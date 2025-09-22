package camera

import (
	"context"
	"fmt"
	"log"
	"sync"
	"time"

	"face-detection-worker/internal/config"
	"face-detection-worker/internal/processor"
)

type Manager struct {
	config     *config.Config
	processors map[string]*processor.Processor
	mutex      sync.RWMutex
}

type CameraInfo struct {
	ID       string `json:"id"`
	RTSPURL  string `json:"rtspUrl"`
	Status   string `json:"status"`
	FPS      int    `json:"fps"`
	LastSeen time.Time `json:"lastSeen"`
}

func NewManager(cfg *config.Config) *Manager {
	return &Manager{
		config:     cfg,
		processors: make(map[string]*processor.Processor),
	}
}

func (m *Manager) StartCamera(cameraID, rtspURL string) error {
	m.mutex.Lock()
	defer m.mutex.Unlock()

	// Check if camera is already running
	if _, exists := m.processors[cameraID]; exists {
		return fmt.Errorf("camera %s is already running", cameraID)
	}

	// Check concurrent stream limit
	if len(m.processors) >= m.config.MaxConcurrentStreams {
		return fmt.Errorf("maximum concurrent streams (%d) reached", m.config.MaxConcurrentStreams)
	}

	// Create new processor
	proc, err := processor.NewProcessor(cameraID, rtspURL, m.config)
	if err != nil {
		return fmt.Errorf("failed to create processor: %w", err)
	}

	// Start processing
	ctx, cancel := context.WithCancel(context.Background())
	go func() {
		defer cancel()
		if err := proc.Start(ctx); err != nil {
			log.Printf("Processor error for camera %s: %v", cameraID, err)
		}
	}()

	m.processors[cameraID] = proc
	log.Printf("🎥 Started camera %s with RTSP URL: %s", cameraID, rtspURL)

	return nil
}

func (m *Manager) StopCamera(cameraID string) error {
	m.mutex.Lock()
	defer m.mutex.Unlock()

	proc, exists := m.processors[cameraID]
	if !exists {
		return fmt.Errorf("camera %s is not running", cameraID)
	}

	// Stop processor
	proc.Stop()
	delete(m.processors, cameraID)

	log.Printf("🛑 Stopped camera %s", cameraID)
	return nil
}

func (m *Manager) GetActiveStreamCount() int {
	m.mutex.RLock()
	defer m.mutex.RUnlock()
	return len(m.processors)
}

func (m *Manager) ListCameras() []CameraInfo {
	m.mutex.RLock()
	defer m.mutex.RUnlock()

	cameras := make([]CameraInfo, 0, len(m.processors))
	for id, proc := range m.processors {
		cameras = append(cameras, CameraInfo{
			ID:       id,
			RTSPURL:  proc.GetRTSPURL(),
			Status:   proc.GetStatus(),
			FPS:      proc.GetFPS(),
			LastSeen: proc.GetLastSeen(),
		})
	}

	return cameras
}

func (m *Manager) GetCameraStatus(cameraID string) string {
	m.mutex.RLock()
	defer m.mutex.RUnlock()

	proc, exists := m.processors[cameraID]
	if !exists {
		return "not_found"
	}

	return proc.GetStatus()
}
