from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict


class NotificationChannel(str, Enum):
    SMS = "sms"
    WHATSAPP = "whatsapp"


class NotificationStatus(str, Enum):
    SKIPPED = "SKIPPED"
    RATE_LIMITED = "RATE_LIMITED"
    QUEUED = "QUEUED"
    SENT = "SENT"
    DELIVERED = "DELIVERED"
    FAILED = "FAILED"
    ACKNOWLEDGED = "ACKNOWLEDGED"


class NotificationLog(BaseModel):
    id: str
    alert_id: str
    channel: NotificationChannel
    recipient: str
    message: str
    status: NotificationStatus
    created_at: datetime
    updated_at: datetime
    message_sid: Optional[str] = None
    error_code: Optional[str] = None
    error_message: Optional[str] = None
    snapshot_url: Optional[str] = None
    acknowledgment_from: Optional[str] = None
    acknowledgment_body: Optional[str] = None
    acknowledged_at: Optional[datetime] = None

    model_config = ConfigDict(
        json_encoders={datetime: lambda value: value.isoformat()}
    )
