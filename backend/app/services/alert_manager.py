import json
from collections import defaultdict
from datetime import datetime
from typing import Callable, List, Optional

from ..models.alert import Alert, AlertStatus, ThreatLevel
from .database import get_connection


class AlertManager:
    """
    SQLite-backed alert manager with callback hooks for WebSocket and mobile notifications.
    """

    def __init__(self, max_alerts: int = 1000):
        self.max_alerts = max_alerts
        self.alert_callbacks: List[Callable] = []

    def _row_to_alert(self, row) -> Alert:
        detections = json.loads(row["detections_json"]) if row["detections_json"] else None
        assigned_staff = json.loads(row["assigned_staff_json"]) if row["assigned_staff_json"] else None
        return Alert(
            id=row["id"],
            threat=row["threat"],
            threat_level=ThreatLevel(row["threat_level"]),
            timestamp=datetime.fromisoformat(row["timestamp"]),
            zone=row["zone"],
            latitude=row["latitude"],
            longitude=row["longitude"],
            status=AlertStatus(row["status"]),
            assigned_to=row["assigned_to"],
            description=row["description"],
            reason=row["reason"],
            snapshot_path=row["snapshot_path"],
            detections=detections,
            camera_name=row["camera_name"],
            assigned_staff=assigned_staff,
        )

    def add_alert(self, alert: Alert) -> Alert:
        with get_connection() as connection:
            connection.execute(
                """
                INSERT OR REPLACE INTO alerts (
                    id, threat, threat_level, reason, zone, latitude, longitude, status,
                    assigned_to, timestamp, description, snapshot_path, detections_json,
                    camera_name, assigned_staff_json
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    alert.id,
                    alert.threat,
                    alert.threat_level.value,
                    alert.reason,
                    alert.zone,
                    alert.latitude,
                    alert.longitude,
                    alert.status.value,
                    alert.assigned_to,
                    alert.timestamp.isoformat(),
                    alert.description,
                    alert.snapshot_path,
                    json.dumps(alert.detections) if alert.detections else None,
                    alert.camera_name,
                    json.dumps(alert.assigned_staff) if alert.assigned_staff else None,
                ),
            )
        self._notify_subscribers(alert, event="alert")
        return alert

    def get_alerts(
        self,
        limit: int = 50,
        zone: Optional[str] = None,
        status: Optional[AlertStatus] = None,
        threat_level: Optional[ThreatLevel] = None,
        search: Optional[str] = None,
        assigned_to: Optional[str] = None,
    ) -> List[Alert]:
        query = "SELECT * FROM alerts WHERE 1=1"
        params = []
        if zone:
            query += " AND zone = ?"
            params.append(zone)
        if status:
            query += " AND status = ?"
            params.append(status.value)
        if threat_level:
            query += " AND threat_level = ?"
            params.append(threat_level.value)
        if assigned_to:
            query += " AND assigned_to = ?"
            params.append(assigned_to)
        if search:
            query += " AND (LOWER(threat) LIKE ? OR LOWER(description) LIKE ? OR LOWER(zone) LIKE ?)"
            like = f"%{search.lower()}%"
            params.extend([like, like, like])
        query += " ORDER BY timestamp DESC LIMIT ?"
        params.append(limit)

        with get_connection() as connection:
            rows = connection.execute(query, params).fetchall()
        return [self._row_to_alert(row) for row in rows]

    def get_alert_by_id(self, alert_id: str) -> Optional[Alert]:
        with get_connection() as connection:
            row = connection.execute("SELECT * FROM alerts WHERE id = ?", (alert_id,)).fetchone()
        return self._row_to_alert(row) if row else None

    def get_alerts_by_level(self, threat_level: ThreatLevel) -> List[Alert]:
        return self.get_alerts(limit=self.max_alerts, threat_level=threat_level)

    def update_alert_status(self, alert_id: str, new_status: AlertStatus) -> Optional[Alert]:
        with get_connection() as connection:
            connection.execute(
                "UPDATE alerts SET status = ? WHERE id = ?",
                (new_status.value, alert_id),
            )
        updated_alert = self.get_alert_by_id(alert_id)
        if updated_alert:
            self._notify_subscribers(updated_alert, event="alert_update")
        return updated_alert

    def reassign_alert(self, alert_id: str, staff: dict) -> Optional[Alert]:
        with get_connection() as connection:
            connection.execute(
                "UPDATE alerts SET assigned_to = ?, assigned_staff_json = ? WHERE id = ?",
                (staff.get("id"), json.dumps(staff), alert_id),
            )
        updated_alert = self.get_alert_by_id(alert_id)
        if updated_alert:
            self._notify_subscribers(updated_alert, event="alert_update")
        return updated_alert

    def accept_alert(self, alert_id: str) -> Optional[Alert]:
        return self.update_alert_status(alert_id, AlertStatus.ACCEPTED)

    def ignore_alert(self, alert_id: str) -> Optional[Alert]:
        return self.update_alert_status(alert_id, AlertStatus.IGNORED)

    def resolve_alert(self, alert_id: str) -> Optional[Alert]:
        return self.update_alert_status(alert_id, AlertStatus.RESOLVED)

    def register_callback(self, callback: Callable):
        self.alert_callbacks.append(callback)

    def _notify_subscribers(self, alert: Alert, event: str = "alert"):
        for callback in self.alert_callbacks:
            try:
                callback(alert, event)
            except Exception as exc:
                print(f"Error in alert callback: {exc}")

    def get_stats(self, system_status: Optional[dict] = None) -> dict:
        alerts = self.get_alerts(limit=self.max_alerts)
        timeline = defaultdict(lambda: {"total": 0, "high": 0})
        alerts_per_zone = defaultdict(int)
        alerts_by_level = {level.value: 0 for level in ThreatLevel}
        alerts_by_status = {status.value: 0 for status in AlertStatus}

        for alert in alerts:
            alerts_by_level[alert.threat_level.value] += 1
            alerts_by_status[alert.status.value] += 1
            alerts_per_zone[alert.zone or "Unknown"] += 1
            bucket = alert.timestamp.strftime("%H:%M")
            timeline[bucket]["total"] += 1
            if alert.threat_level == ThreatLevel.HIGH:
                timeline[bucket]["high"] += 1

        return {
            "total_alerts": len(alerts),
            "high_severity_alerts": alerts_by_level[ThreatLevel.HIGH.value],
            "active_alerts": alerts_by_status[AlertStatus.NEW.value] + alerts_by_status[AlertStatus.ACCEPTED.value],
            "alerts_per_zone": dict(sorted(alerts_per_zone.items())),
            "alerts_by_level": alerts_by_level,
            "alerts_by_status": alerts_by_status,
            "alerts_timeline": [
                {"bucket": bucket, **values}
                for bucket, values in sorted(timeline.items(), key=lambda item: item[0])[-8:]
            ],
            "system_status": system_status or {},
        }
