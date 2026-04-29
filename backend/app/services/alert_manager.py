from collections import defaultdict
from datetime import datetime
from typing import Callable, List, Optional

from ..models.alert import Alert, AlertStatus, ThreatLevel


class AlertManager:
    """
    Manages alert storage and retrieval.
    Uses in-memory storage for now, but keeps the API shaped like a production service.
    """

    def __init__(self, max_alerts: int = 1000):
        self.alerts: List[Alert] = []
        self.max_alerts = max_alerts
        self.alert_callbacks: List[Callable] = []

    def add_alert(self, alert: Alert) -> Alert:
        """Add an alert and maintain max size."""
        self.alerts.insert(0, alert)
        if len(self.alerts) > self.max_alerts:
            self.alerts = self.alerts[:self.max_alerts]

        self._notify_subscribers(alert, event="alert")
        return alert

    def get_alerts(
        self,
        limit: int = 50,
        zone: Optional[str] = None,
        status: Optional[AlertStatus] = None,
        threat_level: Optional[ThreatLevel] = None,
        search: Optional[str] = None,
    ) -> List[Alert]:
        """Get recent alerts with optional filters."""
        alerts = self.alerts

        if zone:
            alerts = [alert for alert in alerts if alert.zone == zone]
        if status:
            alerts = [alert for alert in alerts if alert.status == status]
        if threat_level:
            alerts = [alert for alert in alerts if alert.threat_level == threat_level]
        if search:
            query = search.lower()
            alerts = [
                alert
                for alert in alerts
                if query in (alert.threat or "").lower()
                or query in (alert.description or "").lower()
                or query in (alert.zone or "").lower()
            ]

        return alerts[:limit]

    def get_alert_by_id(self, alert_id: str) -> Optional[Alert]:
        """Get alert by ID."""
        for alert in self.alerts:
            if alert.id == alert_id:
                return alert
        return None

    def get_alerts_by_level(self, threat_level: ThreatLevel) -> List[Alert]:
        """Get alerts by threat level."""
        return [alert for alert in self.alerts if alert.threat_level == threat_level]

    def get_alerts_since(self, timestamp: datetime) -> List[Alert]:
        """Get alerts since a specific timestamp."""
        return [alert for alert in self.alerts if alert.timestamp >= timestamp]

    def update_alert_status(self, alert_id: str, new_status: AlertStatus) -> Optional[Alert]:
        """Update alert status and preserve history."""
        for index, alert in enumerate(self.alerts):
            if alert.id == alert_id:
                updated_alert = alert.model_copy(update={"status": new_status})
                self.alerts[index] = updated_alert
                self._notify_subscribers(updated_alert, event="alert_update")
                return updated_alert
        return None

    def accept_alert(self, alert_id: str) -> Optional[Alert]:
        return self.update_alert_status(alert_id, AlertStatus.ACCEPTED)

    def ignore_alert(self, alert_id: str) -> Optional[Alert]:
        return self.update_alert_status(alert_id, AlertStatus.IGNORED)

    def resolve_alert(self, alert_id: str) -> Optional[Alert]:
        return self.update_alert_status(alert_id, AlertStatus.RESOLVED)

    def register_callback(self, callback: Callable):
        """Register callback for alert events."""
        self.alert_callbacks.append(callback)

    def _notify_subscribers(self, alert: Alert, event: str = "alert"):
        """Notify all subscribers of alert events."""
        for callback in self.alert_callbacks:
            try:
                callback(alert, event)
            except Exception as exc:
                print(f"Error in alert callback: {exc}")

    def get_stats(self, system_status: Optional[dict] = None) -> dict:
        """Get dashboard-friendly alert statistics."""
        timeline = defaultdict(lambda: {"total": 0, "high": 0})
        alerts_per_zone = defaultdict(int)
        alerts_by_level = {level.value: 0 for level in ThreatLevel}
        alerts_by_status = {status.value: 0 for status in AlertStatus}

        for alert in self.alerts:
            alerts_by_level[alert.threat_level.value] += 1
            alerts_by_status[alert.status.value] += 1
            alerts_per_zone[alert.zone or "Unknown"] += 1

            bucket = alert.timestamp.strftime("%H:%M")
            timeline[bucket]["total"] += 1
            if alert.threat_level == ThreatLevel.HIGH:
                timeline[bucket]["high"] += 1

        ordered_timeline = [
            {"bucket": bucket, **values}
            for bucket, values in sorted(timeline.items(), key=lambda item: item[0])[-8:]
        ]

        high_severity_alerts = alerts_by_level[ThreatLevel.HIGH.value]
        active_alerts = (
            alerts_by_status[AlertStatus.NEW.value]
            + alerts_by_status[AlertStatus.ACCEPTED.value]
        )

        return {
            "total_alerts": len(self.alerts),
            "high_severity_alerts": high_severity_alerts,
            "active_alerts": active_alerts,
            "alerts_per_zone": dict(sorted(alerts_per_zone.items())),
            "alerts_by_level": alerts_by_level,
            "alerts_by_status": alerts_by_status,
            "alerts_timeline": ordered_timeline,
            "system_status": system_status or {},
        }
