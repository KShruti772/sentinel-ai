import uuid
from datetime import datetime, timedelta
from typing import List, Optional

from ..models.alert import Alert, ThreatLevel
from ..models.detection import Detection


class ThreatEngine:
    """
    Threat analysis engine with practical alert cooldowns for webcam surveillance.
    """

    def __init__(self):
        self.threat_history: List[Alert] = []
        self.max_history = 100
        self.motion_alert_threshold = 0.12
        self.cooldown_seconds = {
            ThreatLevel.HIGH: 8,
            ThreatLevel.MEDIUM: 12,
        }
        self.last_alert_by_key: dict[str, datetime] = {}

    def analyze(self, detections: List[Detection], motion_score: float = 0.0) -> tuple:
        """
        Returns: (threat_level, threat, description, raw_data)
        """
        person_detections = [detection for detection in detections if detection.class_name == "person"]
        weapon_detections = [detection for detection in detections if detection.class_name != "person"]

        person_count = len(person_detections)
        weapon_count = len(weapon_detections)
        weapon_classes = sorted({detection.class_name for detection in weapon_detections})
        aggressive_motion = person_count >= 2 and motion_score >= self.motion_alert_threshold

        if weapon_count and person_count:
            threat_level = ThreatLevel.HIGH
            threat = "Armed individual detected"
            description = (
                f"{person_count} person(s) detected with {weapon_count} weapon(s): "
                f"{', '.join(weapon_classes)}"
            )
        elif weapon_count:
            threat_level = ThreatLevel.HIGH
            threat = "Weapon detected"
            description = f"Weapon-like object detected: {', '.join(weapon_classes)}"
        elif aggressive_motion:
            threat_level = ThreatLevel.MEDIUM
            threat = "Aggressive crowd movement"
            description = (
                f"{person_count} person(s) moving aggressively in frame "
                f"(motion score {motion_score:.2f})"
            )
        elif person_count:
            threat_level = ThreatLevel.LOW
            threat = "Person detected"
            description = f"{person_count} person(s) present in monitored area"
        else:
            threat_level = ThreatLevel.SAFE
            threat = "No threat detected"
            description = "No suspicious activity detected"

        raw_data = {
            "persons": person_count,
            "weapons": weapon_count,
            "weapon_types": weapon_classes,
            "has_person": bool(person_count),
            "has_weapon": bool(weapon_count),
            "aggressive_motion": aggressive_motion,
            "motion_score": round(motion_score, 4),
            "detections_count": len(detections),
        }

        return threat_level, threat, description, raw_data

    def create_alert(
        self,
        threat_level: ThreatLevel,
        threat: str,
        description: str,
        detections: List[Detection],
        zone: str,
        snapshot_path: Optional[str] = None,
        camera_name: Optional[str] = None,
        reason: Optional[str] = None,
        raw_data: Optional[dict] = None,
    ) -> Alert:
        return Alert(
            id=str(uuid.uuid4()),
            threat=threat,
            threat_level=threat_level,
            timestamp=datetime.now(),
            zone=zone,
            description=description,
            reason=reason or description,
            snapshot_path=snapshot_path,
            camera_name=camera_name,
            detections={
                "count": len(detections),
                "summary": raw_data or {},
                "details": [
                    {
                        "class": detection.class_name,
                        "confidence": detection.confidence,
                        "bbox": detection.bbox,
                    }
                    for detection in detections
                ],
            },
        )

    def should_trigger_alert(self, threat_level: ThreatLevel, raw_data: dict, zone: str) -> bool:
        """
        Trigger alerts only for weapon detection or aggressive multi-person motion,
        and suppress duplicates with a short cooldown.
        """
        if threat_level not in {ThreatLevel.HIGH, ThreatLevel.MEDIUM}:
            return False

        if raw_data.get("has_weapon"):
            key = f"{zone}:weapon:{'-'.join(raw_data.get('weapon_types', [])) or 'unknown'}"
        elif raw_data.get("aggressive_motion"):
            key = f"{zone}:motion"
        else:
            return False

        last_alert_at = self.last_alert_by_key.get(key)
        cooldown = timedelta(seconds=self.cooldown_seconds[threat_level])
        now = datetime.now()

        if last_alert_at and now - last_alert_at < cooldown:
            return False

        self.last_alert_by_key[key] = now
        return True
