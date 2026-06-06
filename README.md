# SentinelAI - Real-Time AI Surveillance System

## Overview

SentinelAI is an intelligent real-time surveillance system that detects suspicious activities using AI-powered video analysis. Unlike traditional CCTV systems, SentinelAI focuses on contextual understanding by combining object detection, motion analysis, and behavior logic to reduce false alerts.

## Features

- Live camera monitoring
- AI-based object detection with YOLOv8
- Motion-based threat analysis
- Smart alert generation with contextual rules
- Real-time alerts through WebSocket
- Admin and Staff dashboards
- Alert response system: Accept, Ignore, Resolve
- Live frame preview and detection metadata
- Connected client and system status tracking

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: FastAPI, Python
- AI: YOLOv8, Ultralytics
- Video: OpenCV
- Communication: REST APIs and WebSockets

## System Flow

```text
Camera -> YOLO Detection -> Motion Analysis -> Threat Logic -> Backend -> WebSocket -> Dashboards
```

## Detection Logic

SentinelAI does not alert on simple object presence. It combines object, motion, and behavior context.

- Weapon detected with high motion and scene change: HIGH threat
- Multiple persons with high motion and scene change: MEDIUM threat
- Weapon detected with low motion: SAFE
- Person only: SAFE
- Static or repetitive frames: ignored

Alerts are throttled with a cooldown to avoid noisy duplicates.

## Installation

### 1. Clone Repository

```bash
git clone <repo-link>
cd Belagavi
```

### 2. Backend Setup

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn run:app --reload
```

Backend runs at:

```text
http://127.0.0.1:8000
```

Important endpoints:

- `GET /api/status`
- `GET /api/stats`
- `GET /api/alerts`
- `POST /api/alerts`
- `POST /api/update-status`
- `WS /ws/alerts`

### 3. Frontend Setup

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Dashboards:

- Admin: `http://localhost:5173/admin`
- Staff: `http://localhost:5173/staff`

### 4. Run Detection

Open a third terminal from the project root:

```powershell
python detection.py
```

Press `q` in the OpenCV camera window to stop detection.

## How It Works

1. Camera captures live frames.
2. YOLO detects people and potential threat objects.
3. Frame differencing computes motion score.
4. Contextual rules determine threat level.
5. Valid alerts are sent to the FastAPI backend.
6. Backend broadcasts alerts through WebSocket.
7. Admin and Staff dashboards update instantly.
8. Staff can accept, ignore, or resolve alerts.

## Alert Format

```json
{
  "threat": "HIGH",
  "reason": "Aggressive movement with object",
  "zone": "Camera-1",
  "motion": 12.4,
  "objects": ["person", "knife"],
  "timestamp": "2026-04-30T10:30:00"
}
```

## Runtime Tuning

The detector can be tuned with environment variables:

```powershell
$env:SENTINEL_MOTION_THRESHOLD="9.0"
$env:SENTINEL_SCENE_CHANGE_THRESHOLD="6.0"
$env:SENTINEL_STATIC_FRAME_THRESHOLD="1.5"
$env:SENTINEL_MOTION_WINDOW="5"
$env:SENTINEL_CONFIDENCE="0.45"
```

## Usage

- Start the backend.
- Start the frontend.
- Start `detection.py`.
- Open the Admin or Staff dashboard.
- Perform a contextual test activity with movement.
- Observe real-time alerts and live frame metadata.

## Notes

- The system is designed to avoid false alerts from normal activity.
- Person-only detection does not generate alerts.
- Static weapon-like objects do not generate alerts unless motion context is suspicious.
- The default setup runs on CPU.
- YOLOv8 class availability depends on the model weights used.

## Future Scope

- Action recognition models
- Multi-camera scaling
- Persistent database storage
- Role-based authentication
- Mobile notifications
- Cloud deployment
- Edge-device optimization

## Team

Built for real-world surveillance innovation and intelligent monitoring.

## Vision

Transform passive CCTV systems into proactive AI-powered security solutions.
