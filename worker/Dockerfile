FROM golang:1.21-alpine AS builder

# Install build dependencies
RUN apk add --no-cache \
    gcc \
    g++ \
    musl-dev \
    pkgconfig \
    opencv-dev \
    libc-dev

WORKDIR /app

# Copy go mod files
COPY go.mod ./
COPY go.sum* ./

# Download dependencies
RUN go mod download

# Copy source code
COPY . .

# Generate go.sum and build
RUN go mod tidy
RUN CGO_ENABLED=1 GOOS=linux go build -a -installsuffix cgo -o main .

# Final stage
FROM alpine:latest

# Install runtime dependencies
RUN apk add --no-cache \
    opencv \
    ffmpeg \
    ca-certificates

# Create models directory
RUN mkdir -p /models

# Copy face detection model
COPY models/haarcascade_frontalface_default.xml /models/

# Copy binary from builder stage
COPY --from=builder /app/main /app/main

WORKDIR /app

# Expose port
EXPOSE 8080

# Run the application
CMD ["./main"]
