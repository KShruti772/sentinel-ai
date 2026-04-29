from pydantic import BaseModel
from typing import List, Tuple


class Detection(BaseModel):
    """YOLOv8 Detection result"""
    class_name: str
    confidence: float
    bbox: List[float]  # [x1, y1, x2, y2]
    center: Tuple[float, float]  # (cx, cy)


class Frame(BaseModel):
    """Frame analysis result"""
    frame_id: int
    detections: List[Detection]
    threat_level: str
    has_weapon: bool
    has_person: bool
