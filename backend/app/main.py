import asyncio
import logging
import os
import sys
from datetime import datetime
from pathlib import Path
from typing import Optional

import cv2
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.api import alerts_router, auth_router, health_router, notifications_router, stats_router
from app.api.alerts import set_alert_manager, set_staff_manager as set_alert_staff_manager, set_system_status_provider
from app.api.auth import set_staff_manager as set_auth_staff_manager
from app.api.notifications import set_notification_service
from app.services import (
    AIDetectionService,
    AlertManager,
    NotificationService,
    ThreatEngine,
    VideoProcessor,
)
from app.services.database import init_database
from app.services.staff_manager import StaffManager


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="SentinelAI",
    description="Real-time AI surveillance backend",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost",
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "ws://localhost:3000",
        "ws://localhost:5173",
        "ws://127.0.0.1:3000",
        "ws://127.0.0.1:5173",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[dict] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append({
            "socket": websocket,
            "role": websocket.query_params.get("role", "admin"),
            "user_id": websocket.query_params.get("user_id"),
        })
        print("Client connected:", len(self.active_connections))
        logger.info("✅ Client connected. Total connections: %d", len(self.active_connections))

    def disconnect(self, websocket: WebSocket):
        before = len(self.active_connections)
        self.active_connections = [
            connection for connection in self.active_connections if connection["socket"] is not websocket
        ]
        if before != len(self.active_connections):
            print("Client disconnected:", len(self.active_connections))
            logger.info("❌ Client disconnected. Total connections: %d", len(self.active_connections))

    def can_receive(self, connection: dict, message: dict) -> bool:
        if connection.get("role") == "admin":
            return True
        if message.get("type") not in {"alert", "alert_update"}:
            return True
        alert = message.get("data") or {}
        return alert.get("assigned_to") == connection.get("user_id")

    async def broadcast(self, message: dict):
        """Broadcast message to all connected clients"""
        if not self.active_connections:
            logger.debug("⚠️ No active connections to broadcast to")
            return

        disconnected = []
        for connection in self.active_connections:
            try:
                if self.can_receive(connection, message):
                    await connection["socket"].send_json(message)
            except Exception as exc:
                logger.warning("📤 Failed to send to client: %s", exc)
                disconnected.append(connection["socket"])

        # Clean up disconnected clients
        for connection in disconnected:
            self.disconnect(connection)
            
        if len(self.active_connections) > 0:
            logger.debug("📡 Broadcast sent to %d client(s)", len(self.active_connections))


init_database()
manager = ConnectionManager()
alert_manager = AlertManager(max_alerts=1000)
threat_engine = ThreatEngine()
notification_service = NotificationService()
staff_manager = StaffManager()

set_alert_manager(alert_manager)
set_notification_service(notification_service)
set_alert_staff_manager(staff_manager)
set_auth_staff_manager(staff_manager)

snapshots_dir = Path("./snapshots")
snapshots_dir.mkdir(exist_ok=True, parents=True)
app.mount("/snapshots", StaticFiles(directory=str(snapshots_dir)), name="snapshots")

enable_internal_detection = os.getenv("ENABLE_INTERNAL_DETECTION", "false").lower() == "true"
ai_service = AIDetectionService(model_name="yolov8n.pt") if enable_internal_detection else None
video_processor = VideoProcessor(target_width=640, target_height=480) if enable_internal_detection else None
video_capture: Optional[cv2.VideoCapture] = None
camera_status = {
    "state": "IDLE" if not enable_internal_detection else "INITIALIZING",
    "last_error": None,
}
latest_frame_analysis = {
    "frame_id": 0,
    "threat_level": "SAFE",
    "threat": "No frame data yet",
    "camera_name": "Camera-1",
    "zone": "Camera-1",
    "detection_count": 0,
    "raw_data": {"message": "Waiting for live frame analysis"},
    "preview_image": None,
    "timestamp": None,
}


def open_video_capture() -> Optional[cv2.VideoCapture]:
    """Open the laptop webcam using DirectShow first for reliable Windows behavior."""
    backends = [cv2.CAP_DSHOW, cv2.CAP_ANY]

    for backend in backends:
        capture = cv2.VideoCapture(0, backend)
        if capture.isOpened():
            capture.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            capture.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            capture.set(cv2.CAP_PROP_BUFFERSIZE, 1)
            camera_status["state"] = "ONLINE"
            camera_status["last_error"] = None
            logger.info("Opened webcam with backend %s", backend)
            return capture
        capture.release()

    camera_status["state"] = "OFFLINE"
    camera_status["last_error"] = "Unable to open laptop camera"
    logger.error(camera_status["last_error"])
    return None


def serialize_alert(alert):
    payload = alert.model_dump(mode="json")
    payload["threat_level"] = alert.threat_level.value
    payload["status"] = alert.status.value
    payload["threat"] = payload.get("threat") or payload.get("reason") or payload.get("description")
    payload["description"] = payload.get("description") or payload.get("reason") or payload.get("threat")
    return payload


async def broadcast_alert(alert, event="alert"):
    logger.info("🚨 Broadcasting alert: %s (Event: %s)", alert.threat if hasattr(alert, 'threat') else alert, event)
    await manager.broadcast({"type": event, "data": serialize_alert(alert)})


async def broadcast_frame_analysis(frame_payload: dict):
    latest_frame_analysis.update(frame_payload)
    await manager.broadcast({"type": "frame_analysis", "data": latest_frame_analysis})


async def broadcast_status():
    await manager.broadcast({"type": "system_status", "data": get_system_status()})


def handle_alert_event(alert, event="alert"):
    asyncio.create_task(broadcast_alert(alert, event))


def handle_mobile_notification_event(alert, event="alert"):
    if event == "alert":
        assigned_phone = (alert.assigned_staff or {}).get("phone") if hasattr(alert, "assigned_staff") else None
        if assigned_phone:
            asyncio.create_task(notification_service.send_alert_to_staff(alert, assigned_phone))
        else:
            asyncio.create_task(notification_service.send_high_risk_alert(alert))


alert_manager.register_callback(handle_alert_event)
alert_manager.register_callback(handle_mobile_notification_event)


def get_system_status():
    return {
        "camera_status": camera_status["state"],
        "camera_error": camera_status["last_error"],
        "ai_status": (
            "MODEL_READY"
            if ai_service and ai_service.model
            else "EXTERNAL_DETECTOR"
            if not enable_internal_detection
            else "MODEL_ERROR"
        ),
        "supported_weapon_labels": sorted(ai_service.weapon_labels) if ai_service else [],
        "mobile_notifications": notification_service.get_health(),
        "websocket_clients": len(manager.active_connections),
        "snapshot_storage": "READY" if snapshots_dir.exists() else "UNAVAILABLE",
        "detection_source": "internal-backend" if enable_internal_detection else "external-detector",
        "latest_frame_at": latest_frame_analysis.get("timestamp"),
        "last_updated": datetime.now().isoformat(),
    }


set_system_status_provider(get_system_status)

app.include_router(alerts_router)
app.include_router(auth_router)
app.include_router(stats_router)
app.include_router(health_router)
app.include_router(notifications_router)


@app.post("/api/frame-analysis")
async def ingest_frame_analysis(frame_payload: dict):
    """
    Receive live frame analysis from an external detector and fan it out over WebSocket.
    """
    frame_payload.setdefault("timestamp", datetime.now().isoformat())
    frame_payload.setdefault("camera_name", "Camera-1")
    frame_payload.setdefault("zone", "Camera-1")
    frame_payload.setdefault("threat_level", "SAFE")
    frame_payload.setdefault("threat", "No threat detected")
    frame_payload.setdefault("detection_count", 0)
    frame_payload.setdefault("raw_data", {})
    frame_payload.setdefault("preview_image", None)

    camera_status["state"] = "ONLINE"
    camera_status["last_error"] = None
    await broadcast_frame_analysis(frame_payload)
    return {"success": True}


@app.get("/api/frame-analysis/latest")
async def get_latest_frame_analysis():
    return latest_frame_analysis


@app.get("/api/status")
async def get_status():
    status = get_system_status()
    has_live_frames = bool(latest_frame_analysis.get("timestamp"))
    return {
        "websocket_clients": status["websocket_clients"],
        "camera": "ONLINE" if has_live_frames else status["camera_status"],
        "ai": "RUNNING" if has_live_frames else status["ai_status"],
        "latest_frame_at": status["latest_frame_at"],
        "detection_source": status["detection_source"],
    }


async def ensure_camera_ready() -> bool:
    global video_capture

    if video_capture is not None and video_capture.isOpened():
        return True

    video_capture = await asyncio.to_thread(open_video_capture)
    return video_capture is not None


async def surveillance_loop():
    """
    Optional internal surveillance loop.
    Disabled by default so an external detection runner can own the webcam.
    """
    global video_capture
    frame_id = 0
    camera_name = "Camera-1"
    zone_name = "Camera-1"

    while True:
        try:
            if not await ensure_camera_ready():
                await broadcast_frame_analysis(
                    {
                        "frame_id": frame_id,
                        "threat_level": "SAFE",
                        "threat": "Camera unavailable",
                        "camera_name": camera_name,
                        "zone": zone_name,
                        "detection_count": 0,
                        "raw_data": {
                            "message": "Waiting for laptop camera",
                            "camera_error": camera_status["last_error"],
                        },
                        "preview_image": None,
                        "timestamp": datetime.now().isoformat(),
                    }
                )
                await asyncio.sleep(2)
                continue

            success, capture_frame = await asyncio.to_thread(video_capture.read)
            if not success or capture_frame is None:
                camera_status["state"] = "OFFLINE"
                camera_status["last_error"] = "Failed to read frame from laptop camera"
                if video_capture is not None:
                    video_capture.release()
                    video_capture = None
                await asyncio.sleep(1)
                continue

            frame = video_processor.resize_frame(capture_frame)
            if not video_processor.should_process_frame():
                frame_id += 1
                await asyncio.sleep(0.01)
                continue

            motion_score = video_processor.analyze_motion(frame)
            detections, raw_results = ai_service.detect(frame)
            threat_level, threat, description, raw_data = threat_engine.analyze(
                detections,
                motion_score=motion_score,
            )

            raw_data["supported_weapon_labels"] = raw_results.get("supported_weapon_labels", [])
            raw_data["person_boxes"] = raw_results.get("persons", [])
            raw_data["weapon_boxes"] = raw_results.get("weapons", [])

            annotated_frame = ai_service.annotate_frame(
                frame,
                detections,
                threat_level=threat_level.value,
                summary=f"{camera_name} | {threat}",
            )

            if threat_engine.should_trigger_alert(threat_level, raw_data, zone=zone_name):
                snapshot_filename = f"alert_{frame_id}_{int(datetime.now().timestamp())}.jpg"
                snapshot_path = snapshots_dir / snapshot_filename
                video_processor.save_frame(annotated_frame, str(snapshot_path))

                alert = threat_engine.create_alert(
                    threat_level=threat_level,
                    threat=threat,
                    description=description,
                    detections=detections,
                    zone=zone_name,
                    snapshot_path=f"/snapshots/{snapshot_filename}",
                    camera_name=camera_name,
                    reason=description,
                    raw_data=raw_data,
                )
                alert_manager.add_alert(alert)
                logger.info("Internal detector triggered alert: %s", threat)

            await broadcast_frame_analysis(
                {
                    "frame_id": frame_id,
                    "threat_level": threat_level.value,
                    "threat": threat,
                    "camera_name": camera_name,
                    "zone": zone_name,
                    "detection_count": len(detections),
                    "raw_data": raw_data,
                    "preview_image": video_processor.encode_preview(annotated_frame),
                    "timestamp": datetime.now().isoformat(),
                }
            )

            frame_id += 1
            await asyncio.sleep(0.03)
        except Exception as exc:
            camera_status["state"] = "ERROR"
            camera_status["last_error"] = str(exc)
            logger.exception("Error in surveillance loop")
            await asyncio.sleep(1)


@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time alert streaming"""
    try:
        await manager.connect(websocket)
        logger.info("✅ WebSocket client connected from %s", websocket.client)
        
        # Send initial connection confirmation
        await websocket.send_json(
            {
                "type": "connected",
                "message": "Connected to SentinelAI",
                "data": get_system_status(),
            }
        )
        await broadcast_status()
        
        while True:
            try:
                # Wait for incoming messages (ping/pong heartbeat)
                data = await websocket.receive_text()
                
                if data == "ping":
                    await websocket.send_json({"type": "pong"})
                    logger.debug("📡 Heartbeat pong sent")
                else:
                    logger.debug("📨 Received: %s", data)
                    
            except WebSocketDisconnect:
                logger.info("❌ WebSocket client disconnected gracefully")
                manager.disconnect(websocket)
                await broadcast_status()
                break
            except Exception as receive_exc:
                logger.error("⚠️ Error receiving data: %s", receive_exc)
                manager.disconnect(websocket)
                await broadcast_status()
                break
                
    except Exception as conn_exc:
        logger.error("❌ WebSocket connection error: %s", conn_exc)
        try:
            manager.disconnect(websocket)
            await broadcast_status()
        except:
            pass


@app.on_event("startup")
async def startup_event():
    logger.info("SentinelAI backend starting")
    if enable_internal_detection:
        asyncio.create_task(surveillance_loop())
        logger.info("Internal live surveillance loop started")
    else:
        logger.info("Internal detection disabled; waiting for external detector input")


@app.on_event("shutdown")
async def shutdown_event():
    global video_capture
    if video_capture is not None:
        video_capture.release()
        video_capture = None


@app.get("/")
async def root():
    return {
        "service": "SentinelAI Backend",
        "version": "1.0.0",
        "status": "running",
        "mode": "live-webcam" if enable_internal_detection else "external-detector",
        "endpoints": {
            "health": "/api/health",
            "alerts": "/api/alerts",
            "frame_analysis": "/api/frame-analysis",
            "stats": "/api/stats",
            "websocket": "/ws/alerts",
            "docs": "/docs",
        },
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False, log_level="info")
