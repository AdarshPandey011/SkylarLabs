package main

import (
	"log"
	"os"

	"face-detection-worker/internal/api"
	"face-detection-worker/internal/camera"
	"face-detection-worker/internal/config"

	"github.com/gin-gonic/gin"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Initialize camera manager
	cameraManager := camera.NewManager(cfg)

	// Initialize API server
	router := gin.Default()
	api.SetupRoutes(router, cameraManager)

	// Start API server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("🚀 Worker service starting on port %s", port)
	log.Printf("📡 Backend URL: %s", cfg.BackendURL)
	log.Printf("🎥 MediaMTX URL: %s", cfg.MediaMTXURL)

	if err := router.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}