package detector

import (
	"image"
	"testing"

	"gocv.io/x/gocv"
)

func TestFaceDetector(t *testing.T) {
	// This is a basic test - in a real scenario, you'd need test images
	// and proper setup for OpenCV
	
	detector, err := NewFaceDetector("/models/haarcascade_frontalface_default.xml", 0.6)
	if err != nil {
		t.Skipf("Skipping test: %v", err)
	}
	defer detector.Close()

	// Create a test image (empty for now)
	img := gocv.NewMat()
	defer img.Close()

	faces := detector.DetectFaces(img)
	
	// Should return empty slice for empty image
	if len(faces) != 0 {
		t.Errorf("Expected 0 faces, got %d", len(faces))
	}
}

func TestCalculateConfidence(t *testing.T) {
	detector := &FaceDetector{
		confidenceThreshold: 0.6,
	}

	// Test small rectangle
	smallRect := image.Rect(0, 0, 10, 10)
	conf := detector.calculateConfidence(smallRect)
	if conf >= 0.5 {
		t.Errorf("Small rectangle should have low confidence, got %f", conf)
	}

	// Test large rectangle
	largeRect := image.Rect(0, 0, 200, 200)
	conf = detector.calculateConfidence(largeRect)
	if conf < 0.5 {
		t.Errorf("Large rectangle should have high confidence, got %f", conf)
	}
}
