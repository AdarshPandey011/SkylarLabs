# Video Walkthrough Script

## 🎥 Demo Video Script (5-7 minutes)

### Introduction (30 seconds)
"Hi, I'm [Your Name], and this is my submission for the Skylark Labs Full Stack Engineer coding test. I've built a Real-Time Multi-Camera Face Detection Dashboard using a microservices architecture with React, Node.js, Go, and WebRTC."

### 1. Project Overview (1 minute)
"Let me show you what I've built:

- **Frontend**: React dashboard with Material-UI for camera management
- **Backend**: Node.js API with Hono framework and PostgreSQL database
- **Worker**: Go service for real-time face detection using OpenCV
- **Streaming**: WebRTC integration via MediaMTX

The application allows users to register cameras via RTSP URLs, view live feeds with face detection overlays, and receive real-time alerts when faces are detected."

### 2. Architecture Walkthrough (1 minute)
"Let me show you the architecture:

- **Frontend** runs on port 3000 with a responsive Material-UI interface
- **Backend API** on port 8000 handles authentication and camera management
- **Worker service** processes RTSP streams and performs face detection
- **PostgreSQL** database stores user data, cameras, and alerts
- **WebSocket** provides real-time communication for alerts

All services are containerized with Docker and orchestrated with Docker Compose."

### 3. Live Demo - Login & Dashboard (1 minute)
"Let's start the demo:

1. **Access the dashboard**: http://localhost:3000
2. **Login** with demo credentials: admin/password
3. **View the dashboard** with camera management interface
4. **See existing cameras** that are already configured"

### 4. Camera Management Demo (1 minute)
"Now let me show you camera management:

1. **Add a new camera**:
   - Name: 'Demo Camera'
   - RTSP URL: [demo URL]
   - Location: 'Test Location'
2. **Edit camera settings**
3. **Delete cameras**
4. **View camera list** with status indicators"

### 5. Face Detection Demo (1 minute)
"Let's test the face detection:

1. **Start a camera stream** by clicking 'Start Stream'
2. **View live video** with face detection overlays
3. **Show real-time alerts** in the alerts panel
4. **Demonstrate WebSocket** real-time updates"

### 6. Technical Features (1 minute)
"Key technical features implemented:

- **JWT Authentication** with protected API endpoints
- **Real-time WebSocket** communication for alerts
- **Concurrent stream processing** supporting multiple cameras
- **Face detection** using OpenCV with Haar cascades
- **Responsive UI** that works on desktop and mobile
- **Error handling** and user feedback throughout"

### 7. Code Quality & Testing (30 seconds)
"The codebase includes:

- **TypeScript** for type safety across frontend and backend
- **Unit tests** for API endpoints and components
- **Docker containerization** for easy deployment
- **Comprehensive documentation** and README
- **Proper error handling** and logging"

### 8. Known Limitations & Future Improvements (30 seconds)
"Current limitations:

- MediaMTX WebRTC integration needs refinement
- Using basic Haar cascades (could upgrade to modern AI models)
- Single worker instance (could be horizontally scaled)

Future improvements would include cloud deployment, advanced AI models, and mobile app development."

### Conclusion (30 seconds)
"This project demonstrates full-stack development skills, real-time systems, computer vision, and microservices architecture. The code is production-ready with proper documentation and testing. Thank you for considering my submission!"

## 📝 Recording Tips

1. **Screen Resolution**: Use 1920x1080 for clear video
2. **Browser**: Use Chrome with developer tools closed
3. **Terminal**: Use a clean terminal with readable font
4. **Audio**: Clear microphone, minimal background noise
5. **Pacing**: Speak clearly and pause between sections
6. **Demo Data**: Use the demo RTSP URLs for guaranteed working streams

## 🎬 Recording Checklist

- [ ] Screen recording software ready
- [ ] Microphone tested
- [ ] All services running
- [ ] Demo data prepared
- [ ] Browser bookmarks ready
- [ ] Terminal commands prepared
- [ ] Script reviewed and practiced
