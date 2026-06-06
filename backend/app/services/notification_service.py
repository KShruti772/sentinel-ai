import asyncio
import os
import re
import uuid
from datetime import datetime, timedelta
from typing import Dict, List, Optional

from ..models.alert import Alert, ThreatLevel
from ..models.notification import (
    NotificationChannel,
    NotificationLog,
    NotificationStatus,
)

try:
    from twilio.base.exceptions import TwilioRestException
    from twilio.rest import Client
except ModuleNotFoundError:
    Client = None
    TwilioRestException = Exception


class NotificationService:
    """
    Sends high-risk alert notifications over Twilio SMS or WhatsApp with cooldown protection.
    """

    def __init__(self, public_base_url: Optional[str] = None, max_logs: int = 500):
        self.public_base_url = (public_base_url or os.getenv("BACKEND_PUBLIC_URL", "")).rstrip("/")
        self.max_logs = max_logs
        self.enabled = os.getenv("ENABLE_MOBILE_NOTIFICATIONS", "true").lower() == "true"
        self.account_sid = os.getenv("TWILIO_ACCOUNT_SID")
        self.auth_token = os.getenv("TWILIO_AUTH_TOKEN")
        self.channel = NotificationChannel(
            os.getenv("TWILIO_CHANNEL", NotificationChannel.WHATSAPP.value).lower()
        )
        self.from_number = os.getenv("TWILIO_FROM_NUMBER", "")
        self.to_numbers = self._parse_recipients(os.getenv("TWILIO_TO_NUMBER", ""))
        self.rate_limit_seconds = int(os.getenv("TWILIO_RATE_LIMIT_SECONDS", "10"))
        self.client = self._build_client()
        self.logs: List[NotificationLog] = []
        self.logs_by_sid: Dict[str, NotificationLog] = {}
        self.last_sent_at_by_key: Dict[str, datetime] = {}

    def _build_client(self):
        if not self.enabled or Client is None or not self.account_sid or not self.auth_token:
            return None
        return Client(self.account_sid, self.auth_token)

    def _parse_recipients(self, raw_recipients: str) -> List[str]:
        return [value.strip() for value in raw_recipients.split(",") if value.strip()]

    def _with_channel_prefix(self, phone_number: str) -> str:
        if self.channel == NotificationChannel.WHATSAPP:
            return phone_number if phone_number.startswith("whatsapp:") else f"whatsapp:{phone_number}"
        return phone_number.replace("whatsapp:", "")

    def _status_callback_url(self) -> Optional[str]:
        if not self.public_base_url:
            return None
        return f"{self.public_base_url}/api/notifications/status"

    def _snapshot_url(self, alert: Alert) -> Optional[str]:
        if not alert.snapshot_path or not self.public_base_url:
            return None
        return f"{self.public_base_url}{alert.snapshot_path}"

    def _notification_key(self, alert: Alert) -> str:
        return f"{alert.zone}:{alert.threat or alert.reason or alert.description or alert.threat_level.value}"

    def _format_message(self, alert: Alert) -> str:
        return (
            "ALERT!\n"
            f"Severity: {alert.threat_level.value}\n"
            f"Threat: {alert.threat or alert.reason or alert.description or 'Unknown'}\n"
            f"Zone: {alert.zone}\n"
            f"Time: {alert.timestamp.isoformat()}\n"
            f"Alert ID: {alert.id}"
        )

    def _append_log(self, log: NotificationLog):
        self.logs.insert(0, log)
        if log.message_sid:
            self.logs_by_sid[log.message_sid] = log
        if len(self.logs) > self.max_logs:
            removed = self.logs.pop()
            if removed.message_sid:
                self.logs_by_sid.pop(removed.message_sid, None)

    async def send_high_risk_alert(self, alert: Alert) -> List[NotificationLog]:
        """
        Send a mobile notification for a high-risk alert if configuration and rate limits allow it.
        """
        if alert.threat_level != ThreatLevel.HIGH:
            return []

        if not self.enabled:
            return [self._create_skipped_log(alert, "Mobile notifications disabled")]

        if not self.client:
            return [self._create_skipped_log(alert, "Twilio client not configured or twilio package missing")]

        if not self.from_number or not self.to_numbers:
            return [self._create_skipped_log(alert, "Twilio sender or recipient numbers missing")]

        key = self._notification_key(alert)
        now = datetime.utcnow()
        previous = self.last_sent_at_by_key.get(key)
        if previous and now - previous < timedelta(seconds=self.rate_limit_seconds):
            return [self._create_rate_limited_log(alert)]

        self.last_sent_at_by_key[key] = now
        message = self._format_message(alert)
        snapshot_url = self._snapshot_url(alert)
        results = []
        for recipient in self.to_numbers:
            result = await asyncio.to_thread(
                self._send_message_sync,
                alert,
                message,
                snapshot_url,
                recipient,
            )
            results.append(result)
        return results

    async def send_alert_to_staff(self, alert: Alert, phone_number: str) -> List[NotificationLog]:
        """
        Send an alert to a specific assigned staff member.
        """
        if not phone_number:
            return [self._create_skipped_log(alert, "Assigned staff phone missing")]

        if not self.enabled:
            return [self._create_skipped_log(alert, "Mobile notifications disabled")]

        if not self.client:
            return [self._create_skipped_log(alert, "Twilio client not configured or twilio package missing")]

        if not self.from_number:
            return [self._create_skipped_log(alert, "Twilio sender number missing")]

        key = f"{self._notification_key(alert)}:{phone_number}"
        now = datetime.utcnow()
        previous = self.last_sent_at_by_key.get(key)
        if previous and now - previous < timedelta(seconds=self.rate_limit_seconds):
            return [self._create_rate_limited_log(alert)]

        self.last_sent_at_by_key[key] = now
        message = self._format_message(alert)
        snapshot_url = self._snapshot_url(alert)
        return [
            await asyncio.to_thread(
                self._send_message_sync,
                alert,
                message,
                snapshot_url,
                phone_number,
            )
        ]

    def _send_message_sync(
        self,
        alert: Alert,
        message: str,
        snapshot_url: Optional[str],
        recipient: str,
    ) -> NotificationLog:
        created_at = datetime.utcnow()
        try:
            kwargs = {
                "body": message,
                "from_": self._with_channel_prefix(self.from_number),
                "to": self._with_channel_prefix(recipient),
            }
            if snapshot_url and self.channel == NotificationChannel.WHATSAPP:
                kwargs["media_url"] = [snapshot_url]
            status_callback = self._status_callback_url()
            if status_callback:
                kwargs["status_callback"] = status_callback

            response = self.client.messages.create(**kwargs)
            log = NotificationLog(
                id=str(uuid.uuid4()),
                alert_id=alert.id,
                channel=self.channel,
                recipient=self._with_channel_prefix(recipient),
                message=message,
                status=NotificationStatus.QUEUED,
                created_at=created_at,
                updated_at=created_at,
                message_sid=response.sid,
                snapshot_url=snapshot_url,
            )
        except TwilioRestException as exc:
            log = NotificationLog(
                id=str(uuid.uuid4()),
                alert_id=alert.id,
                channel=self.channel,
                recipient=self._with_channel_prefix(recipient),
                message=message,
                status=NotificationStatus.FAILED,
                created_at=created_at,
                updated_at=created_at,
                error_code=str(getattr(exc, "code", "") or ""),
                error_message=str(exc),
                snapshot_url=snapshot_url,
            )
        except Exception as exc:
            log = NotificationLog(
                id=str(uuid.uuid4()),
                alert_id=alert.id,
                channel=self.channel,
                recipient=self._with_channel_prefix(recipient),
                message=message,
                status=NotificationStatus.FAILED,
                created_at=created_at,
                updated_at=created_at,
                error_message=str(exc),
                snapshot_url=snapshot_url,
            )

        self._append_log(log)
        return log

    def _create_skipped_log(self, alert: Alert, reason: str) -> NotificationLog:
        now = datetime.utcnow()
        log = NotificationLog(
            id=str(uuid.uuid4()),
            alert_id=alert.id,
            channel=self.channel,
            recipient=",".join(self.to_numbers) or "unconfigured",
            message=self._format_message(alert),
            status=NotificationStatus.SKIPPED,
            created_at=now,
            updated_at=now,
            error_message=reason,
            snapshot_url=self._snapshot_url(alert),
        )
        self._append_log(log)
        return log

    def _create_rate_limited_log(self, alert: Alert) -> NotificationLog:
        now = datetime.utcnow()
        log = NotificationLog(
            id=str(uuid.uuid4()),
            alert_id=alert.id,
            channel=self.channel,
            recipient=",".join(self.to_numbers) or "unconfigured",
            message=self._format_message(alert),
            status=NotificationStatus.RATE_LIMITED,
            created_at=now,
            updated_at=now,
            error_message=f"Suppressed duplicate mobile alert within {self.rate_limit_seconds}s cooldown",
            snapshot_url=self._snapshot_url(alert),
        )
        self._append_log(log)
        return log

    def list_logs(self, limit: int = 100) -> List[NotificationLog]:
        return self.logs[:limit]

    def get_health(self) -> dict:
        return {
            "enabled": self.enabled,
            "configured": bool(self.client and self.from_number and self.to_numbers),
            "package_available": Client is not None,
            "channel": self.channel.value,
            "recipient_count": len(self.to_numbers),
            "rate_limit_seconds": self.rate_limit_seconds,
            "public_base_url": bool(self.public_base_url),
        }

    def update_delivery_status(
        self,
        message_sid: str,
        message_status: str,
        error_code: Optional[str] = None,
        error_message: Optional[str] = None,
    ) -> Optional[NotificationLog]:
        log = self.logs_by_sid.get(message_sid)
        if not log:
            return None

        normalized_status = {
            "queued": NotificationStatus.QUEUED,
            "accepted": NotificationStatus.QUEUED,
            "sent": NotificationStatus.SENT,
            "delivered": NotificationStatus.DELIVERED,
            "read": NotificationStatus.DELIVERED,
            "failed": NotificationStatus.FAILED,
            "undelivered": NotificationStatus.FAILED,
        }.get(message_status.lower(), log.status)

        updated_log = log.model_copy(
            update={
                "status": normalized_status,
                "updated_at": datetime.utcnow(),
                "error_code": error_code or log.error_code,
                "error_message": error_message or log.error_message,
            }
        )
        self._replace_log(updated_log)
        return updated_log

    def mark_acknowledged(self, from_number: str, body: str) -> Optional[NotificationLog]:
        match = re.search(r"ack(?:nowledge)?\s+([a-f0-9-]{8,})", body, re.IGNORECASE)
        if not match:
            return None

        alert_id = match.group(1)
        for log in self.logs:
            if log.alert_id == alert_id:
                updated = log.model_copy(
                    update={
                        "status": NotificationStatus.ACKNOWLEDGED,
                        "updated_at": datetime.utcnow(),
                        "acknowledgment_from": from_number,
                        "acknowledgment_body": body,
                        "acknowledged_at": datetime.utcnow(),
                    }
                )
                self._replace_log(updated)
                return updated
        return None

    def _replace_log(self, updated_log: NotificationLog):
        for index, current in enumerate(self.logs):
            if current.id == updated_log.id:
                self.logs[index] = updated_log
                break
        if updated_log.message_sid:
            self.logs_by_sid[updated_log.message_sid] = updated_log
