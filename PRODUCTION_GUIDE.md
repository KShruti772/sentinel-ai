# 🚀 SentinelAI Production Integration Guide

## System Overview

**SentinelAI** is a real-time AI surveillance platform that integrates:
- **YOLO AI Detection** → **FastAPI Backend** → **WebSocket Streaming** → **React Dashboard**

### Data Flow
```
Camera Feed
    ↓
YOLO Detection (AI Model)
    ↓
Threat Analysis Engine
    ↓
Alert Generation
    ↓
WebSocket Broadcast (Real-time)
    ↓
Frontend React Dashboard
    ↓
Popup Notifications + Live Feed
```

---

## ✅ System Components

### Backend (FastAPI)
- **Location**: `d:\Belagavi\backend\`
- **Port**: 8000
- **Endpoints**:
  - `GET /api/alerts` - Fetch alert history
  - `POST /api/alerts` - Create manual alert
  - `GET /api/health` - Health check
  - `WebSocket /ws/alerts` - Real-time alert streaming

### Frontend (React + Vite)
- **Location**: `d:\Belagavi\sentinel-ai\frontend\`
- **Port**: 5173
- **Features**:
  - Dark theme dashboard (Tailwind CSS)
  - Real-time alert feed
  - Popup notifications
  - Statistics cards
  - WebSocket auto-reconnect

---

## 🎯 Production Deployment

### Prerequisites
```bash
# Python 3.8+
# Node.js 18+
# npm or yarn
```

### Backend Setup

1. **Install Dependencies**
```bash
cd D:\Belagavi\backend
pip install -r requirements.txt
```

2. **Start Backend Server**
```bash
python run.py
```

Expected output:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     SentinelAI Backend starting...
INFO:     Video stream simulator started
```

### Frontend Setup

1. **Install Dependencies**
```bash
cd D:\Belagavi\sentinel-ai\frontend
npm install
```

2. **Build for Production**
```bash
npm run build
```

3. **Run Dev Server (Development)**
```bash
npm run dev
```

Access at: `http://localhost:5173`

---

## 🔧 Configuration

### Environment Variables (Frontend)

Create `.env` file in `sentinel-ai/frontend/`:
```
VITE_API_URL=http://127.0.0.1:8000
VITE_WEBSOCKET_URL=ws://127.0.0.1:8000/ws/alerts
```

### Backend Configuration

Edit `backend/app/main.py`:
- **CORS Origins**: Already configured for localhost:5173
- **Video Capture**: Auto-detects camera, falls back to synthetic frames
- **Model**: Uses YOLO8n (nano model) for speed

---

## 🧪 Testing Integration

### Test Script
```bash
cd D:\Belagavi
python test_integration.py
```

This tests:
- ✓ REST API endpoints
- ✓ WebSocket connection
- ✓ Manual alert creation
- ✓ Alert field normalization

### Manual Testing

**1. Check Backend Health**
```bash
curl http://127.0.0.1:8000/
```

**2. Fetch Alerts via REST**
```bash
curl http://127.0.0.1:8000/api/alerts
```

**3. Create Manual Alert**
```bash
curl -X POST http://127.0.0.1:8000/api/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test-123",
    "threat_level": "HIGH",
    "timestamp": "2024-04-28T10:00:00",
    "description": "Test alert",
    "zone": "Zone A"
  }'
```

**4. Monitor WebSocket** (using wscat)
```bash
wscat -c ws://127.0.0.1:8000/ws/alerts
```

---

## 📊 Dashboard Features

### Header
- **Status Indicator**: Real-time WebSocket connection status
  - 🟢 CONNECTED: Live alerts streaming
  - 🔴 DISCONNECTED: No connection
  - 🟡 ERROR: Connection issue

### Stats Cards
- **Total Alerts**: Cumulative count from session start
- **High Threats**: Count of HIGH severity alerts
- **Active Zones**: Unique zones with detected threats

### Alert Feed
Color-coded alerts:
- 🔴 **HIGH**: Red border, critical incidents
- 🟡 **LOW**: Amber border, warnings
- 🟢 **SAFE**: Green border, no threats

Each alert shows:
- Zone location
- Threat description
- Timestamp
- Status

### Popup Notifications
- Auto-dismiss after 5 seconds
- Audio alert on HIGH threats (440 Hz tone)
- Stacked queue (max 3 visible)
- One-click dismiss

---

## 🚨 Alert Structure

**Backend Alert**
```json
{
  "type": "alert",
  "data": {
    "id": "uuid",
    "threat_level": "HIGH|LOW|SAFE",
    "timestamp": "2024-04-28T10:00:00",
    "description": "Detected threat details",
    "zone": "Zone A",
    "snapshot_path": "/snapshots/alert_123.jpg"
  }
}
```

**Frontend Normalized Alert**
```json
{
  "id": "uuid",
  "threat": "HIGH|LOW|SAFE",
  "reason": "Detected threat details",
  "zone": "Zone A",
  "timestamp": "2024-04-28T10:00:00",
  "time": "10:00",
  "status": "active"
}
```

---

## ⚡ Performance Optimizations

### Frontend
- **WebSocket**: Real-time updates (no polling)
- **React Hooks**: Memoized selectors for stats
- **Component Structure**: Reusable, optimized components
- **CSS**: Tailwind utility classes (optimized for production)

### Backend
- **Async Processing**: Non-blocking WebSocket broadcasts
- **Frame Skipping**: Configurable frame rate (default 30fps)
- **Memory Management**: Alert queue limited to 1000 items
- **Connection Pooling**: Efficient client management

---

## 🐛 Troubleshooting

### WebSocket Connection Failed
```
Error: WebSocket connection to ws://127.0.0.1:8000/ws/alerts failed
```

**Solutions**:
1. Verify backend is running: `http://127.0.0.1:8000`
2. Check CORS configuration in `backend/app/main.py`
3. Ensure firewall allows WebSocket traffic
4. Clear browser cache and reload

### No Alerts Appearing
1. Check backend logs for errors
2. Verify camera is connected (fallback: synthetic frames)
3. Run integration test to check alert creation
4. Check browser console for JavaScript errors

### High CPU Usage
1. Reduce frame processing rate in `video_processor`
2. Use larger YOLO model size (nano → small)
3. Disable synthetic frame generation if using real camera

---

## 📈 Scaling for Production

### Multi-Client Support
- WebSocket broadcasts to all connected clients
- Horizontal scaling via load balancer
- Redis for distributed alert queue (optional)

### Database Integration
Replace in-memory AlertManager with:
- PostgreSQL for persistence
- MongoDB for flexible schema
- TimescaleDB for time-series data

### Monitoring
- Prometheus metrics endpoint
- ELK stack integration
- Alert history API pagination

---

## 📝 Code Structure

```
sentinel-ai/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, WebSocket endpoint
│   │   ├── api/
│   │   │   ├── alerts.py        # REST endpoints
│   │   │   └── health.py        # Health checks
│   │   ├── models/
│   │   │   ├── alert.py         # Alert data model
│   │   │   └── detection.py     # Detection model
│   │   └── services/
│   │       ├── ai_service.py    # YOLO integration
│   │       ├── alert_manager.py # Alert storage
│   │       ├── threat_engine.py # Threat analysis
│   │       └── video_processor.py # Frame handling
│   ├── requirements.txt
│   └── run.py
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main dashboard
│   │   ├── main.jsx             # Entry point
│   │   ├── index.css            # Tailwind styles
│   │   ├── components/
│   │   │   ├── AlertCard.jsx    # Alert display
│   │   │   ├── PopupAlert.jsx   # Notification popup
│   │   │   └── StatsCard.jsx    # Statistics card
│   │   └── services/
│   │       └── websocket.js     # WebSocket client
│   ├── tailwind.config.js       # Tailwind configuration
│   ├── postcss.config.js        # PostCSS configuration
│   ├── vite.config.js           # Vite configuration
│   └── package.json
│
└── test_integration.py          # Integration tests
```

---

## 🎓 Key Integration Points

### 1. Alert Generation (Backend)
```python
# ThreatEngine analyzes detections
threat_level, description, _ = threat_engine.analyze(detections)

# Create alert object
alert = threat_engine.create_alert(
    threat_level=threat_level,
    description=description,
    detections=detections,
    zone="Zone A"
)

# Add to manager
alert_manager.add_alert(alert)

# Broadcast via WebSocket
await manager.broadcast({
    "type": "alert",
    "data": {...}
})
```

### 2. Alert Reception (Frontend)
```javascript
// Connect to WebSocket
websocketClient.connect(
  (message) => {
    // Parse incoming alert
    const alert = parseIncomingMessage(message)
    if (alert) addAlert(alert)
  },
  () => setConnectionStatus('CONNECTED'),
  ...
)

// Normalize backend fields
const normalizeAlert = (payload) => {
  const threat = source.threat_level ?? 'SAFE'
  const reason = source.description ?? 'Unknown'
  // ... map all fields
}
```

### 3. UI Update
```javascript
// Alerts appear instantly in feed
alerts.map(alert => <AlertCard key={alert.id} alert={alert} />)

// Popup notifications
popupAlerts.map(alert => <PopupAlert alert={alert} />)

// Statistics update
const totalAlerts = alerts.length
const highThreats = alerts.filter(a => a.threat === 'HIGH').length
```

---

## ✨ Features

- ✅ Real-time WebSocket alerts (no polling)
- ✅ AI-powered threat detection (YOLO)
- ✅ Responsive dark theme dashboard
- ✅ Popup notifications with auto-dismiss
- ✅ Statistics tracking and display
- ✅ Zone-based alert organization
- ✅ Manual alert creation API
- ✅ REST API for alert history
- ✅ Automatic WebSocket reconnection
- ✅ Minimal re-renders via memoization
- ✅ Production-level error handling
- ✅ CORS enabled for frontend

---

## 🚀 Ready for Production!

SentinelAI is now fully integrated and production-ready. The system:
1. ✅ Detects threats in real-time
2. ✅ Broadcasts alerts instantly via WebSocket
3. ✅ Displays live dashboard with metrics
4. ✅ Notifies users with popup alerts
5. ✅ Handles reconnections automatically
6. ✅ Scales efficiently with proper resource management

**Start the system**:
```bash
# Terminal 1: Backend
cd D:\Belagavi\backend && python run.py

# Terminal 2: Frontend
cd D:\Belagavi\sentinel-ai\frontend && npm run dev

# Terminal 3: Tests (optional)
cd D:\Belagavi && python test_integration.py
```

Dashboard: `http://localhost:5173`

---

**Built with ❤️ by your AI Surveillance Team**
