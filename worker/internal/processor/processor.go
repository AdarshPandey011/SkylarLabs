package processor

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"image"
	"log"
	"net/http"
	"sync"
	"time"

	"face-detection-worker/internal/config"
	"face-detection-worker/internal/detector"
	"face-detection-worker/internal/streamer"
	"gocv.io/x/gocv"
)

type Processor struct {
	cameraID     string
	rtspURL      string
	config       *config.Config
	detector     *detector.FaceDetector
	streamer     *streamer.RTSPStreamer
	status       string
	fps          int
	lastSeen     time.Time
	mutex        sync.RWMutex
	stopChan     chan struct{}
}

type AlertData struct {
	CameraID     string                 `json:"cameraId"`
	Confidence   float64                `json:"confidence"`
	BoundingBox  map[string]interface{} `json:"boundingBox"`
	FrameURL     string                 `json:"frameUrl,omitempty"`
}

func NewProcessor(cameraID, rtspURL string, cfg *config.Config) (*Processor, error) {
	// Initialize face detector
	det, err := detector.NewFaceDetector(cfg.FaceModelPath, cfg.ConfidenceThreshold)
	if err != nil {
		return nil, fmt.Errorf("failed to initialize face detector: %w", err)
	}

	// Initialize RTSP streamer
	str, err := streamer.NewRTSPStreamer(rtspURL, cfg.MediaMTXURL)
	if err != nil {
		return nil, fmt.Errorf("failed to initialize streamer: %w", err)
	}

	return &Processor{
		cameraID: cameraID,
		rtspURL:  rtspURL,
		config:   cfg,
		detector: det,
		streamer: str,
		status:   "initialized",
		stopChan: make(chan struct{}),
	}, nil
}

func (p *Processor) Start(ctx context.Context) error {
	p.mutex.Lock()
	p.status = "starting"
	p.mutex.Unlock()

	// Start RTSP stream
	if err := p.streamer.Start(); err != nil {
		p.mutex.Lock()
		p.status = "error"
		p.mutex.Unlock()
		return fmt.Errorf("failed to start stream: %w", err)
	}

	p.mutex.Lock()
	p.status = "running"
	p.mutex.Unlock()

	log.Printf("🎥 Started processing camera %s", p.cameraID)

	// Main processing loop
	frameCount := 0
	fpsStartTime := time.Now()
	ticker := time.NewTicker(time.Second / 30) // 30 FPS target
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-p.stopChan:
			return nil
		case <-ticker.C:
			// Get frame from streamer
			frame := p.streamer.GetFrame()
			if frame.Empty() {
				continue
			}

			p.mutex.Lock()
			p.lastSeen = time.Now()
			p.mutex.Unlock()

			// Run face detection
			faces := p.detector.DetectFaces(frame)
			
			// Draw bounding boxes and overlay info
			p.drawOverlays(frame, faces)

			// Send frame to MediaMTX
			if err := p.streamer.SendFrame(frame); err != nil {
				log.Printf("Failed to send frame for camera %s: %v", p.cameraID, err)
			}

			// Process face detections
			for _, face := range faces {
				if face.Confidence >= p.config.ConfidenceThreshold {
					p.sendAlert(face, frame)
				}
			}

			// Calculate FPS
			frameCount++
			if frameCount%30 == 0 {
				elapsed := time.Since(fpsStartTime)
				p.mutex.Lock()
				p.fps = int(float64(frameCount) / elapsed.Seconds())
				p.mutex.Unlock()
				fpsStartTime = time.Now()
				frameCount = 0
			}
		}
	}
}

func (p *Processor) Stop() {
	close(p.stopChan)
	p.streamer.Stop()
	
	p.mutex.Lock()
	p.status = "stopped"
	p.mutex.Unlock()

	log.Printf("🛑 Stopped processing camera %s", p.cameraID)
}

func (p *Processor) drawOverlays(frame gocv.Mat, faces []detector.FaceDetection) {
	// Draw camera info
	infoText := fmt.Sprintf("Camera: %s | FPS: %d", p.cameraID, p.GetFPS())
	gocv.PutText(&frame, infoText, image.Pt(10, 30), gocv.FontHersheyPlain, 1.2, gocv.NewScalar(0, 255, 0, 0), 2)

	// Draw face bounding boxes
	for _, face := range faces {
		if face.Confidence >= p.config.ConfidenceThreshold {
			// Draw bounding box
			gocv.Rectangle(&frame, face.Rectangle, gocv.NewScalar(0, 255, 0, 0), 2)
			
			// Draw confidence text
			confidenceText := fmt.Sprintf("%.1f%%", face.Confidence*100)
			gocv.PutText(&frame, confidenceText, image.Pt(face.Rectangle.Min.X, face.Rectangle.Min.Y-10), 
				gocv.FontHersheyPlain, 1, gocv.NewScalar(0, 255, 0, 0), 2)
		}
	}
}

func (p *Processor) sendAlert(face detector.FaceDetection, frame gocv.Mat) {
	// Create alert data
	alert := AlertData{
		CameraID:    p.cameraID,
		Confidence:  face.Confidence,
		BoundingBox: map[string]interface{}{
			"x":      face.Rectangle.Min.X,
			"y":      face.Rectangle.Min.Y,
			"width":  face.Rectangle.Dx(),
			"height": face.Rectangle.Dy(),
		},
	}

	// Send alert to backend
	alertJSON, err := json.Marshal(alert)
	if err != nil {
		log.Printf("Failed to marshal alert: %v", err)
		return
	}

	resp, err := http.Post(p.config.BackendURL+"/api/alerts", "application/json", bytes.NewBuffer(alertJSON))
	if err != nil {
		log.Printf("Failed to send alert to backend: %v", err)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusCreated {
		log.Printf("Backend returned error for alert: %d", resp.StatusCode)
	}
}

func (p *Processor) GetRTSPURL() string {
	return p.rtspURL
}

func (p *Processor) GetStatus() string {
	p.mutex.RLock()
	defer p.mutex.RUnlock()
	return p.status
}

func (p *Processor) GetFPS() int {
	p.mutex.RLock()
	defer p.mutex.RUnlock()
	return p.fps
}

func (p *Processor) GetLastSeen() time.Time {
	p.mutex.RLock()
	defer p.mutex.RUnlock()
	return p.lastSeen
}