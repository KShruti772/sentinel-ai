import uuid
from datetime import datetime

from fastapi import APIRouter, HTTPException
from typing import List, Optional
from ..models.alert import (
    Alert,
    AlertCreate,
    AlertResponse,
    AlertStatus,
    AlertStatusUpdate,
    ThreatLevel,
)
from ..services.alert_manager import AlertManager

alerts_router = APIRouter(prefix="/api/alerts", tags=["alerts"])
stats_router = APIRouter(prefix="/api", tags=["stats"])

# Global alert manager instance (will be injected from main.py)
alert_manager: AlertManager = None
system_status_provider = None


def set_alert_manager(manager: AlertManager):
    """Set the global alert manager instance"""
    global alert_manager
    alert_manager = manager


def set_system_status_provider(provider):
    """Set a callback used by /api/stats for live system health details."""
    global system_status_provider
    system_status_provider = provider


@alerts_router.get("/", response_model=List[Alert])
@alerts_router.get("", response_model=List[Alert])
async def get_alerts(
    limit: int = 50,
    zone: Optional[str] = None,
    status: Optional[AlertStatus] = None,
    threat_level: Optional[ThreatLevel] = None,
    search: Optional[str] = None,
):
    """Get recent alerts with optional filters"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")
    return alert_manager.get_alerts(
        limit=limit,
        zone=zone,
        status=status,
        threat_level=threat_level,
        search=search,
    )


@alerts_router.get("/{alert_id}", response_model=Alert)
async def get_alert(alert_id: str):
    """Get alert by ID"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")
    
    alert = alert_manager.get_alert_by_id(alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    return alert


@alerts_router.get("/level/{threat_level}", response_model=List[Alert])
async def get_alerts_by_level(threat_level: str):
    """Get alerts by threat level"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")
    
    try:
        level = ThreatLevel[threat_level.upper()]
    except KeyError:
        raise HTTPException(status_code=400, detail="Invalid threat level")
    
    return alert_manager.get_alerts_by_level(level)


def normalize_alert_payload(payload: AlertCreate) -> Alert:
    """Accept both rich internal alerts and compact live-detector payloads."""
    threat_level = payload.threat_level
    threat_text = payload.threat

    if threat_level is None and threat_text:
        try:
            threat_level = ThreatLevel[threat_text.upper()]
        except KeyError:
            threat_level = None

    threat_level = threat_level or ThreatLevel.LOW
    reason = payload.reason or payload.description
    if not reason and threat_text and threat_text.upper() in ThreatLevel.__members__:
        reason = f"{threat_level.value.title()} threat detected"

    display_threat = threat_text
    if not display_threat or display_threat.upper() in ThreatLevel.__members__:
        display_threat = reason or f"{threat_level.value.title()} threat"

    detections = payload.detections or {}
    if payload.objects is not None:
        detections["objects"] = payload.objects
    if payload.motion is not None:
        detections["motion"] = payload.motion

    return Alert(
        id=payload.id or str(uuid.uuid4()),
        threat=display_threat,
        threat_level=threat_level,
        timestamp=payload.timestamp or datetime.now(),
        zone=payload.zone or "Camera-1",
        status=payload.status or AlertStatus.NEW,
        description=payload.description or reason or display_threat,
        reason=reason or payload.description or display_threat,
        snapshot_path=payload.snapshot_path,
        detections=detections or None,
        camera_name=payload.camera_name or payload.zone or "Camera-1",
    )


@alerts_router.post("/", response_model=AlertResponse)
@alerts_router.post("", response_model=AlertResponse)
async def create_alert(alert: AlertCreate):
    """Create a manual alert"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")

    normalized_alert = normalize_alert_payload(alert)
    created_alert = alert_manager.add_alert(normalized_alert)
    return AlertResponse(
        success=True,
        message="Alert created successfully",
        alert=created_alert
    )


@alerts_router.post("/{alert_id}/accept", response_model=AlertResponse)
async def accept_alert(alert_id: str):
    """Accept an alert and assign it for response"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")

    updated_alert = alert_manager.accept_alert(alert_id)
    if not updated_alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    return AlertResponse(
        success=True,
        message="Alert accepted",
        alert=updated_alert
    )


@alerts_router.post("/{alert_id}/ignore", response_model=AlertResponse)
async def ignore_alert(alert_id: str):
    """Ignore an alert and keep it in history"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")

    updated_alert = alert_manager.ignore_alert(alert_id)
    if not updated_alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    return AlertResponse(
        success=True,
        message="Alert ignored",
        alert=updated_alert
    )


@stats_router.get("/stats", response_model=dict)
async def get_stats():
    """Get alert statistics"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")

    system_status = system_status_provider() if system_status_provider else {}
    return alert_manager.get_stats(system_status=system_status)


@stats_router.post("/update-status", response_model=AlertResponse)
async def update_alert_status(payload: AlertStatusUpdate):
    """Update alert status from staff response controls."""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")

    updated_alert = alert_manager.update_alert_status(payload.id, payload.status)
    if not updated_alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    return AlertResponse(
        success=True,
        message=f"Alert status updated to {payload.status.value}",
        alert=updated_alert,
    )


@alerts_router.patch("/{alert_id}/resolve", response_model=AlertResponse)
async def resolve_alert(alert_id: str):
    """Resolve an alert"""
    if alert_manager is None:
        raise HTTPException(status_code=500, detail="Alert manager not initialized")

    updated_alert = alert_manager.resolve_alert(alert_id)
    if not updated_alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    return AlertResponse(
        success=True,
        message="Alert resolved",
        alert=updated_alert
    )
