from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict


class ThreatLevel(str, Enum):
    SAFE = "SAFE"
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class AlertStatus(str, Enum):
    NEW = "NEW"
    ACCEPTED = "ACCEPTED"
    IGNORED = "IGNORED"
    RESOLVED = "RESOLVED"


class Alert(BaseModel):
    id: str
    threat: Optional[str] = None
    threat_level: ThreatLevel
    timestamp: datetime
    zone: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: AlertStatus = AlertStatus.NEW
    assigned_to: Optional[str] = None
    description: Optional[str] = None
    reason: Optional[str] = None
    snapshot_path: Optional[str] = None
    detections: Optional[dict] = None
    camera_name: Optional[str] = None
    assigned_staff: Optional[dict] = None

    model_config = ConfigDict(
        json_encoders={datetime: lambda value: value.isoformat()}
    )


class AlertCreate(BaseModel):
    id: Optional[str] = None
    threat: Optional[str] = None
    threat_level: Optional[ThreatLevel] = None
    timestamp: Optional[datetime] = None
    zone: str = "Camera-1"
    status: AlertStatus = AlertStatus.NEW
    description: Optional[str] = None
    reason: Optional[str] = None
    snapshot_path: Optional[str] = None
    detections: Optional[dict] = None
    camera_name: Optional[str] = None
    objects: Optional[list] = None
    motion: Optional[float] = None
    motion_score: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    assigned_staff: Optional[dict] = None


class AlertStatusUpdate(BaseModel):
    id: str
    status: AlertStatus


class AlertResponse(BaseModel):
    success: bool
    message: str
    alert: Optional[Alert] = None


class Detection(BaseModel):
    class_name: str
    confidence: float
    bbox: list  # [x1, y1, x2, y2]
    center: tuple  # (cx, cy)
