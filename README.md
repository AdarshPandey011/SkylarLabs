# Real-Time Multi-Camera Face Detection Dashboard (WebRTC)

A microservices-based dashboard application for real-time face detection across multiple camera streams with WebRTC integration.

## 🎯 Project Overview

This application allows users to:
- Register cameras via RTSP URLs
- View live camera feeds with real-time face detection overlays
- Receive instant WebSocket alerts when faces are detected
- Manage multiple camera streams simultaneously
- Monitor face detection statistics and history

## 🏗️ Architecture

### Microservices
- **Frontend**: React + TypeScript + Material-UI
- **Backend API**: Node.js + Hono + Prisma + PostgreSQL
- **Worker Service**: Go + OpenCV + FFmpeg + MediaMTX
- **Database**: PostgreSQL
- **Streaming**: MediaMTX for WebRTC signaling

### Key Features
- ✅ JWT Authentication
- ✅ Camera Management (CRUD)
- ✅ Real-time Face Detection
- ✅ WebSocket Alerts
- ✅ WebRTC Live Streaming
- ✅ Responsive UI
- ✅ Docker Containerization

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Go 1.21+ (for worker development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd udp
   ```

2. **Start all services**
   ```bash
   ./start.sh
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - MediaMTX: http://localhost:8888

### Demo Credentials
```
Username: admin
Password: password
```

## 📱 Usage

### 1. Login
- Navigate to http://localhost:3000
- Use demo credentials: `admin` / `password`

### 2. Add Cameras
- Click "Add Camera" button
- Enter camera details:
  - **Name**: Camera identifier
  - **RTSP URL**: Camera stream URL
  - **Location**: Physical location

### 3. Sample RTSP URLs for Testing
```
# Demo streams (always work)
rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov
rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_175k.mov
rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_350k.mov

# IP Camera format
rtsp://username:password@192.168.1.100:554/stream1
rtsp://admin:password@192.168.1.100:554/cam/realmonitor?channel=1&subtype=0
```

### 4. Start Streaming
- Click "Start Stream" on any camera
- View live video with face detection overlays
- Monitor real-time alerts

## 🛠️ Development

### Backend API
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Worker Service
```bash
cd worker
go mod tidy
go run main.go
```

### Database
```bash
# Reset database
cd backend
npx prisma db push --force-reset
npm run db:seed
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/verify` - Verify JWT token

### Cameras
- `GET /api/cameras` - List user cameras
- `POST /api/cameras` - Create camera
- `PUT /api/cameras/:id` - Update camera
- `DELETE /api/cameras/:id` - Delete camera
- `POST /api/cameras/:id/start` - Start camera stream
- `POST /api/cameras/:id/stop` - Stop camera stream

### Alerts
- `GET /api/alerts` - List face detection alerts
- `GET /api/alerts/camera/:cameraId` - Camera-specific alerts
- `GET /api/alerts/stats` - Alert statistics

## 🧪 Testing

### Test Camera Connectivity
```bash
./test-camera.sh <rtsp_url>
```

### API Testing
```bash
# Health check
curl http://localhost:8000/health

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'
```

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 3000 | React dashboard |
| Backend | 8000 | API server |
| Worker | 8082 | Face detection worker |
| Database | 5434 | PostgreSQL |
| MediaMTX | 8888 | WebRTC streaming |

## 📁 Project Structure

```
udp/
├── frontend/          # React frontend
├── backend/           # Node.js API
├── worker/            # Go worker service
├── docker-compose.yml # Service orchestration
├── mediamtx.yml      # MediaMTX configuration
├── start.sh          # Quick start script
├── test-camera.sh    # Camera testing utility
└── README.md         # This file
```

## 🔧 Configuration

### Environment Variables

#### Backend
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: JWT signing secret
- `WORKER_URL`: Worker service URL

#### Frontend
- `VITE_API_URL`: Backend API URL

#### Worker
- `BACKEND_URL`: Backend API URL
- `MEDIAMTX_URL`: MediaMTX server URL

## 🚨 Known Limitations

1. **MediaMTX Integration**: Currently experiencing configuration issues with MediaMTX WebRTC setup
2. **Face Detection Model**: Using basic Haar cascades; could be improved with modern AI models
3. **Streaming Latency**: Some latency in WebRTC streaming due to processing pipeline
4. **Mobile Optimization**: UI could be further optimized for mobile devices
5. **Error Handling**: Limited error recovery for failed camera connections

## 🔮 Future Improvements

1. **Advanced AI Models**: Integrate YOLO, RetinaFace, or MTCNN for better accuracy
2. **Cloud Deployment**: AWS/Azure deployment with auto-scaling
3. **Mobile App**: React Native companion app
4. **Analytics Dashboard**: Advanced charts and insights
5. **Message Queue**: Redis/RabbitMQ for better alert handling
6. **Kubernetes**: Production-grade orchestration
7. **Monitoring**: Prometheus/Grafana integration

## 📝 License

This project is developed as a coding test for Skylark Labs.

## 👨‍💻 Author

Developed as part of Skylark Labs Full Stack Engineer coding test.

---

**Submission Date**: September 22, 2025  
**Repository**: [GitHub Link]  
**Live Demo**: [Demo URL]  
**Contact**: [Your Email]