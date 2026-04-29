# 🛡️ SentinelAI - Real-Time Threat Intelligence System

A production-grade AI-powered surveillance system that processes live video feeds, detects suspicious activity in real-time, and generates intelligent threat alerts through a modern web dashboard.

## 🎯 Features

### ✨ Core Capabilities
- **🤖 AI Detection**: YOLO v8 real-time object detection
- **🚨 Threat Analysis**: Intelligent threat level classification
- **⚡ WebSocket Alerts**: Instant real-time alert broadcasting
- **📊 Live Dashboard**: Modern dark-theme React interface
- **🔔 Popup Notifications**: Auto-dismiss alerts with audio cues
- **📈 Statistics**: Real-time threat tracking and metrics
- **🔄 Auto-Reconnect**: Resilient WebSocket connection handling
- **🎨 Responsive Design**: Tailwind CSS powered UI

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     VIDEO SOURCES                           │
│                   (Cameras/RTMP/Files)                      │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│              BACKEND (FastAPI + YOLOv8)                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Video Processing Service                            │   │
│  │ - Frame resize & optimization                       │   │
│  │ - Frame skipping (every 3rd frame)                  │   │
│  └────────────────┬────────────────────────────────────┘   │
│                   │                                         │
│  ┌────────────────▼────────────────────────────────────┐   │
│  │ AI Detection Service (YOLOv8)                       │   │
│  │ - Person detection                                  │   │
│  │ - Weapon detection (knife, gun)                     │   │
│  │ - Confidence scoring                                │   │
│  └────────────────┬────────────────────────────────────┘   │
│                   │                                         │
│  ┌────────────────▼────────────────────────────────────┐   │
│  │ Threat Analysis Engine                              │   │
│  │ - Person + Weapon → HIGH                            │   │
│  │ - Person or Weapon → LOW                            │   │
│  │ - Nothing → SAFE                                    │   │
│  └────────────────┬────────────────────────────────────┘   │
│                   │                                         │
│  ┌────────────────▼────────────────────────────────────┐   │
│  │ Alert Manager                                       │   │
│  │ - Store alerts (in-memory)                          │   │
│  │ - Generate snapshots                                │   │
│  │ - REST API endpoints                                │   │
│  └────────────────┬────────────────────────────────────┘   │
│                   │                                         │
└────────────────────────────┬────────────────────────────────┘
                   ┌─────────┴──────────┐
                   │                    │
        ┌──────────▼────────┐  ┌────────▼──────────┐
        │  REST APIs        │  │  WebSocket Server │
        │  /api/alerts      │  │  /ws/alerts       │
        │  /api/health      │  │  Real-time Push   │
        └──────────┬────────┘  └────────┬──────────┘
                   │                    │
        ┌──────────┴────────────────────┴──────────┐
        │                                          │
        ▼                                          ▼
┌──────────────────────────────────────────────────────────────┐
│              FRONTEND (React + Vite + TailwindCSS)           │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Dashboard                                             │ │
│  │  ┌──────────────┬────────────────┬──────────────────┐ │ │
│  │  │ Threat Level │  Live Feed     │  Alert History   │ │ │
│  │  │  Indicator   │  (Simulated)   │  & Statistics    │ │ │
│  │  └──────────────┴────────────────┴──────────────────┘ │ │
│  │                                                        │ │
│  │  • Real-time WebSocket updates                        │ │
│  │  • Color-coded threat levels                          │ │
│  │  • Snapshot modal viewer                              │ │
│  │  • Alert notifications                                │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- Git

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/Scripts/activate  # On Windows
# OR
source venv/bin/activate      # On Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Run backend
python run.py
```

Backend will start on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run dev server
npm run dev
```

Frontend will start on `http://localhost:5173`

### 🎬 View the System

1. Open `http://localhost:5173` in browser
2. Dashboard loads automatically
3. WebSocket connects and starts streaming real-time data
4. Observe threat levels updating in real-time
5. See alerts triggering with snapshots

## 📊 Key Features

### 1. Real-Time Detection
- **YOLOv8 Nano** model (3MB, ultra-fast)
- Detects persons and weapons
- Processes at ~30 FPS with frame skipping
- Optimized for edge deployment

### 2. Threat Intelligence
```
THREAT LOGIC:
- Person + Weapon → 🚨 HIGH
- Person or Weapon → ⚠️ LOW
- Nothing → ✓ SAFE
```

### 3. Real-Time Alerts
- WebSocket push (instant delivery)
- Threat-level color coding
- Snapshot capture with annotations
- Timestamp tracking
- Alert history (in-memory storage)

### 4. Professional Dashboard
- Dark theme (modern cybersecurity aesthetic)
- Live feed simulation
- Threat level indicator with animations
- Alert statistics panel
- Sidebar with quick stats
- Responsive layout

### 5. REST API
```
GET  /api/alerts           - Get all alerts
POST /api/alerts           - Create alert manually
GET  /api/alerts/{id}      - Get alert details
PATCH /api/alerts/{id}/resolve - Mark alert as resolved
GET  /api/alerts/level/{level} - Filter by threat level
GET  /api/alerts/stats     - Get statistics
DELETE /api/alerts/clear   - Clear all alerts
GET  /api/health           - Health check
```

### 6. WebSocket Streaming
```javascript
// Client receives:
{
  "type": "alert",
  "data": {
    "id": "uuid",
    "threat_level": "HIGH",
    "timestamp": "2024-04-27T10:30:00",
    "description": "Person detected with weapon",
    "snapshot_path": "/snapshots/alert_123.jpg"
  }
}
```

## 📁 Project Structure

```
sentinel-ai/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI app with WebSocket
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── alerts.py           # Alert endpoints
│   │   │   └── health.py           # Health check
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── ai_service.py       # YOLOv8 detection
│   │   │   ├── threat_engine.py    # Threat analysis
│   │   │   ├── alert_manager.py    # Alert storage
│   │   │   └── video_processor.py  # Frame handling
│   │   └── models/
│   │       ├── __init__.py
│   │       ├── alert.py            # Data schemas
│   │       └── detection.py        # Detection models
│   ├── requirements.txt
│   └── run.py                       # Entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx       # Main dashboard
│   │   │   ├── ThreatIndicator.jsx # Threat display
│   │   │   ├── AlertsPanel.jsx     # Alert history
│   │   │   ├── LiveFeed.jsx        # Video display
│   │   │   ├── SnapshotModal.jsx   # Alert details
│   │   │   ├── Sidebar.jsx         # Navigation
│   │   │   ├── Header.jsx          # Top bar
│   │   │   └── index.js
│   │   ├── services/
│   │   │   ├── websocket.js        # WebSocket client
│   │   │   └── api.js              # REST client
│   │   ├── App.jsx                 # Root component
│   │   ├── main.jsx                # Entry point
│   │   └── index.css               # Styling
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md                        # This file
```

## 🧠 Technology Stack

### Backend
- **FastAPI** - High-performance Python web framework
- **Uvicorn** - ASGI server
- **YOLOv8** - AI object detection
- **OpenCV** - Video/image processing
- **Python 3.8+**

### Frontend
- **React 18** - UI library
- **Vite** - Lightning-fast build tool
- **TailwindCSS** - Utility-first CSS
- **WebSocket API** - Real-time communication
- **Axios** - HTTP client

### Infrastructure
- **Docker** - Containerization (optional)
- **Uvicorn** - ASGI server
- **CORS** - Cross-origin support

## ⚙️ Configuration

### Backend Environment
Edit `backend/app/main.py`:
```python
# Video processor settings
target_width = 640
target_height = 480
process_frequency = 3  # Process every 3rd frame

# Model
model_name = "yolov8n.pt"  # Nano model
confidence_threshold = 0.5
```

### Frontend Environment
Edit `frontend/vite.config.js`:
```javascript
// Backend URL
VITE_BACKEND_URL = 'http://localhost:8000'

// Port
port: 5173
```

## 🔧 Development

### Adding New Detection Classes

Edit `backend/app/services/ai_service.py`:
```python
self.target_classes = ["person", "knife", "gun", "weapon"]
```

### Modifying Threat Logic

Edit `backend/app/services/threat_engine.py`:
```python
if has_weapon and has_person:
    threat_level = ThreatLevel.HIGH
    # Add more logic
```

### Styling Dashboard

Edit `frontend/tailwind.config.js` for theme colors:
```javascript
colors: {
  'threat-safe': '#10b981',
  'threat-low': '#6366f1',
  'threat-medium': '#f59e0b',
  'threat-high': '#ef4444',
}
```

## 🚀 Deployment

### Backend (Render/Railway)

```bash
# Create .env file
PORT=8000
WORKERS=4

# Deploy
git push heroku main
```

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 📊 Performance Optimization

### Current Optimizations
- ✅ Frame skipping (every 3rd frame)
- ✅ Frame resizing (640x480)
- ✅ Lightweight model (YOLOv8 nano)
- ✅ Async processing
- ✅ WebSocket (vs polling)

### Potential Enhancements
- GPU acceleration (CUDA/TensorRT)
- Model quantization
- Edge deployment (NVIDIA Jetson)
- Redis caching
- Database persistence

## 🧪 Testing

### Test Backend Health
```bash
curl http://localhost:8000/api/health
```

### Test WebSocket
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/alerts');
ws.onmessage = (e) => console.log(JSON.parse(e.data));
```

### Test REST API
```bash
curl http://localhost:8000/api/alerts
```

## 📝 API Examples

### Get Recent Alerts
```bash
curl -X GET "http://localhost:8000/api/alerts?limit=10"
```

### Get Alert Statistics
```bash
curl -X GET "http://localhost:8000/api/alerts/stats"
```

### Filter by Threat Level
```bash
curl -X GET "http://localhost:8000/api/alerts/level/HIGH"
```

## 🎓 Learning Resources

- [YOLOv8 Documentation](https://docs.ultralytics.com/)
- [FastAPI Guide](https://fastapi.tiangolo.com/)
- [React Docs](https://react.dev/)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [TailwindCSS](https://tailwindcss.com/)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👨‍💻 Author

**SentinelAI Development Team**

- Full-stack AI engineering
- Production-ready architecture
- Real-time threat intelligence

## 🆘 Support

For issues and questions:
1. Check GitHub Issues
2. Review documentation
3. Contact development team

## 🔐 Security Considerations

- ✅ CORS configured for production URLs only
- ✅ Input validation on all endpoints
- ✅ WebSocket connection limits
- ✅ Alert history size limits (prevent memory issues)
- ⚠️ TODO: Add authentication
- ⚠️ TODO: Add rate limiting
- ⚠️ TODO: Encrypt sensitive data

## 📌 Roadmap

### Phase 1 (Complete) ✅
- Real-time video processing
- AI detection system
- WebSocket communication
- React dashboard
- Alert management

### Phase 2 (Next)
- [ ] Multi-camera support
- [ ] Database integration
- [ ] User authentication
- [ ] Alert rules engine
- [ ] Historical analytics

### Phase 3 (Future)
- [ ] Mobile app
- [ ] Machine learning model training
- [ ] Advanced threat classification
- [ ] Integration with SIEM systems
- [ ] Geographic heat maps

## 📊 System Requirements

### Minimum
- CPU: 2 cores
- RAM: 4GB
- Storage: 2GB
- GPU: Optional (recommended)

### Recommended
- CPU: 4+ cores
- RAM: 8GB+
- Storage: 10GB+
- GPU: NVIDIA with CUDA support

---

**SentinelAI** - Intelligent Threat Detection in Real-Time 🛡️
