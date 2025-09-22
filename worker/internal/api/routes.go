package api

import (
	"net/http"

	"face-detection-worker/internal/camera"

	"github.com/gin-gonic/gin"
)

type API struct {
	cameraManager *camera.Manager
}

func NewAPI(cameraManager *camera.Manager) *API {
	return &API{
		cameraManager: cameraManager,
	}
}

func SetupRoutes(router *gin.Engine, cameraManager *camera.Manager) {
	api := NewAPI(cameraManager)

	// Health check
	router.GET("/health", api.healthCheck)

	// Camera management
	router.POST("/api/cameras/:id/start", api.startCamera)
	router.POST("/api/cameras/:id/stop", api.stopCamera)
	router.GET("/api/cameras", api.listCameras)
	router.GET("/api/cameras/:id/status", api.getCameraStatus)
}

func (a *API) healthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "ok",
		"service": "face-detection-worker",
		"active_streams": a.cameraManager.GetActiveStreamCount(),
	})
}

func (a *API) startCamera(c *gin.Context) {
	cameraID := c.Param("id")
	
	var req struct {
		RTSPURL string `json:"rtspUrl" binding:"required"`
		CameraID string `json:"cameraId" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := a.cameraManager.StartCamera(cameraID, req.RTSPURL); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Camera started successfully"})
}

func (a *API) stopCamera(c *gin.Context) {
	cameraID := c.Param("id")

	if err := a.cameraManager.StopCamera(cameraID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Camera stopped successfully"})
}

func (a *API) listCameras(c *gin.Context) {
	cameras := a.cameraManager.ListCameras()
	c.JSON(http.StatusOK, gin.H{"cameras": cameras})
}

func (a *API) getCameraStatus(c *gin.Context) {
	cameraID := c.Param("id")
	status := a.cameraManager.GetCameraStatus(cameraID)
	c.JSON(http.StatusOK, gin.H{"status": status})
}
