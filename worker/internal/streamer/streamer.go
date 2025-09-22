package streamer

import (
	"fmt"
	"log"
	"sync"
	"time"

	"gocv.io/x/gocv"
)

type RTSPStreamer struct {
	rtspURL     string
	mediaMTXURL string
	cap         gocv.VideoCapture
	frame       gocv.Mat
	mutex       sync.RWMutex
	running     bool
}

func NewRTSPStreamer(rtspURL, mediaMTXURL string) (*RTSPStreamer, error) {
	return &RTSPStreamer{
		rtspURL:     rtspURL,
		mediaMTXURL: mediaMTXURL,
		frame:       gocv.NewMat(),
	}, nil
}

func (rs *RTSPStreamer) Start() error {
	rs.mutex.Lock()
	defer rs.mutex.Unlock()

	if rs.running {
		return fmt.Errorf("streamer is already running")
	}

	// Open RTSP stream
	cap := gocv.OpenVideoCapture(rs.rtspURL)
	if !cap.IsOpened() {
		return fmt.Errorf("failed to open RTSP stream: %s", rs.rtspURL)
	}

	rs.cap = cap
	rs.running = true

	// Start frame reading goroutine
	go rs.readFrames()

	log.Printf("📡 Started RTSP stream: %s", rs.rtspURL)
	return nil
}

func (rs *RTSPStreamer) readFrames() {
	ticker := time.NewTicker(time.Second / 30) // 30 FPS
	defer ticker.Stop()

	for {
		rs.mutex.RLock()
		if !rs.running {
			rs.mutex.RUnlock()
			break
		}
		rs.mutex.RUnlock()

		select {
		case <-ticker.C:
			rs.mutex.Lock()
			if rs.cap.IsOpened() {
				rs.cap.Read(&rs.frame)
			}
			rs.mutex.Unlock()
		}
	}
}

func (rs *RTSPStreamer) GetFrame() gocv.Mat {
	rs.mutex.RLock()
	defer rs.mutex.RUnlock()
	
	if !rs.running || rs.frame.Empty() {
		return gocv.NewMat()
	}
	
	// Return a copy of the current frame
	frameCopy := gocv.NewMat()
	rs.frame.CopyTo(&frameCopy)
	return frameCopy
}

func (rs *RTSPStreamer) SendFrame(frame gocv.Mat) error {
	// In a real implementation, you would:
	// 1. Encode the frame to a video format (H.264)
	// 2. Send it to MediaMTX via RTMP or other protocol
	// 3. MediaMTX would then serve it via WebRTC
	
	// For this demo, we'll simulate the process
	// In production, you'd use FFmpeg or similar to encode and stream
	
	return nil
}

func (rs *RTSPStreamer) Stop() {
	rs.mutex.Lock()
	defer rs.mutex.Unlock()

	if !rs.running {
		return
	}

	rs.running = false
	
	if rs.cap.IsOpened() {
		rs.cap.Close()
	}
	
	rs.frame.Close()

	log.Printf("🛑 Stopped RTSP stream: %s", rs.rtspURL)
}

func (rs *RTSPStreamer) IsRunning() bool {
	rs.mutex.RLock()
	defer rs.mutex.RUnlock()
	return rs.running
}
