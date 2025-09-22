package config

import (
	"os"
)

type Config struct {
	BackendURL   string
	MediaMTXURL  string
	FaceModelPath string
	ConfidenceThreshold float64
	MaxConcurrentStreams int
}

func Load() *Config {
	return &Config{
		BackendURL:   getEnv("BACKEND_URL", "http://backend:8000"),
		MediaMTXURL:  getEnv("MEDIAMTX_URL", "http://mediamtx:8888"),
		FaceModelPath: getEnv("FACE_MODEL_PATH", "/models/haarcascade_frontalface_default.xml"),
		ConfidenceThreshold: 0.6,
		MaxConcurrentStreams: 4,
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
