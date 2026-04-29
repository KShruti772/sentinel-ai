from typing import List, Optional

from fastapi import APIRouter, Form
from fastapi.responses import PlainTextResponse

from ..models.notification import NotificationLog
from ..services.notification_service import NotificationService

notifications_router = APIRouter(prefix="/api/notifications", tags=["notifications"])

notification_service: Optional[NotificationService] = None


def set_notification_service(service: NotificationService):
    global notification_service
    notification_service = service


@notifications_router.get("/logs", response_model=List[NotificationLog])
async def get_notification_logs(limit: int = 100):
    if notification_service is None:
        return []
    return notification_service.list_logs(limit=limit)


@notifications_router.get("/health", response_model=dict)
async def get_notification_health():
    if notification_service is None:
        return {"configured": False, "enabled": False}
    return notification_service.get_health()


@notifications_router.post("/status")
async def notification_status_callback(
    MessageSid: str = Form(...),
    MessageStatus: str = Form(...),
    ErrorCode: Optional[str] = Form(None),
    ErrorMessage: Optional[str] = Form(None),
):
    if notification_service is not None:
        notification_service.update_delivery_status(
            message_sid=MessageSid,
            message_status=MessageStatus,
            error_code=ErrorCode,
            error_message=ErrorMessage,
        )
    return {"success": True}


@notifications_router.post("/inbound", response_class=PlainTextResponse)
async def notification_inbound_reply(
    From: Optional[str] = Form(None),
    Body: Optional[str] = Form(None),
):
    if notification_service is not None and From and Body:
        notification_service.mark_acknowledged(from_number=From, body=Body)
    return "OK"
