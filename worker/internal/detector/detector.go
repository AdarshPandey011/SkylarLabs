package detector

import (
	"fmt"
	"image"

	"gocv.io/x/gocv"
)

type FaceDetection struct {
	Rectangle  image.Rectangle
	Confidence float64
}

type FaceDetector struct {
	classifier     gocv.CascadeClassifier
	confidenceThreshold float64
}

func NewFaceDetector(modelPath string, confidenceThreshold float64) (*FaceDetector, error) {
	// Load Haar cascade classifier
	classifier := gocv.NewCascadeClassifier()
	if !classifier.Load(modelPath) {
		return nil, fmt.Errorf("failed to load face detection model from %s", modelPath)
	}

	return &FaceDetector{
		classifier:     classifier,
		confidenceThreshold: confidenceThreshold,
	}, nil
}

func (fd *FaceDetector) DetectFaces(frame gocv.Mat) []FaceDetection {
	// Convert to grayscale for better performance
	gray := gocv.NewMat()
	defer gray.Close()
	
	gocv.CvtColor(frame, &gray, gocv.ColorBGRToGray)

	// Detect faces
	rects := fd.classifier.DetectMultiScale(gray)
	
	faces := make([]FaceDetection, 0, len(rects))
	for _, rect := range rects {
		// For Haar cascades, we don't get confidence scores directly
		// We'll use a simple heuristic based on face size
		confidence := fd.calculateConfidence(rect)
		
		if confidence >= fd.confidenceThreshold {
			faces = append(faces, FaceDetection{
				Rectangle:  rect,
				Confidence: confidence,
			})
		}
	}

	return faces
}

func (fd *FaceDetector) calculateConfidence(rect image.Rectangle) float64 {
	// Simple confidence calculation based on face size
	// Larger faces are generally more confident detections
	area := rect.Dx() * rect.Dy()
	
	// Normalize based on typical face sizes (adjust these values based on your use case)
	minArea := 1000  // Minimum face area
	maxArea := 50000 // Maximum face area
	
	if area < minArea {
		return 0.3
	}
	if area > maxArea {
		return 0.9
	}
	
	// Linear interpolation between 0.4 and 0.9
	normalizedArea := float64(area-minArea) / float64(maxArea-minArea)
	return 0.4 + normalizedArea*0.5
}

func (fd *FaceDetector) Close() {
	fd.classifier.Close()
}
