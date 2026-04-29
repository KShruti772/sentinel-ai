import collections
from typing import List, Tuple

import cv2
import numpy as np
import torch
from ultralytics import YOLO
from ultralytics.nn import modules as ultralytics_modules
from ultralytics.nn import tasks as ultralytics_tasks
from ultralytics.nn.tasks import DetectionModel

from ..models.detection import Detection


def patch_ultralytics_torch_safe_load():
    """
    Support PyTorch 2.6 safe-loading behavior for trusted local YOLO weights.
    """
    fallback_safe_globals = [
        DetectionModel,
        torch.nn.modules.container.Sequential,
        torch.nn.modules.module.Module,
        collections.OrderedDict,
    ]

    for module in (ultralytics_modules, ultralytics_tasks):
        for attr in dir(module):
            if attr.startswith("_"):
                continue
            obj = getattr(module, attr, None)
            if isinstance(obj, type):
                fallback_safe_globals.append(obj)

    if hasattr(torch.serialization, "add_safe_globals"):
        torch.serialization.add_safe_globals(fallback_safe_globals)

    original_torch_safe_load = ultralytics_tasks.torch_safe_load

    def patched_torch_safe_load(weight):
        from ultralytics.utils.downloads import attempt_download_asset

        file = attempt_download_asset(weight)
        try:
            return torch.load(file, map_location="cpu", weights_only=False), file
        except ModuleNotFoundError:
            return original_torch_safe_load(weight)

    ultralytics_tasks.torch_safe_load = patched_torch_safe_load


class AIDetectionService:
    """
    YOLOv8-powered detection service optimized for CPU laptop surveillance.
    """

    DEFAULT_WEAPON_CANDIDATES = {
        "knife",
        "scissors",
        "gun",
        "pistol",
        "rifle",
        "weapon",
    }

    def __init__(self, model_name: str = "yolov8n.pt"):
        self.confidence_threshold = 0.5
        patch_ultralytics_torch_safe_load()
        self.model = YOLO(model_name)
        self.model.to("cpu")
        self.class_names = {int(index): name.lower() for index, name in self.model.names.items()}
        self.person_labels = {"person"}
        self.weapon_labels = {
            label for label in self.DEFAULT_WEAPON_CANDIDATES if label in self.class_names.values()
        }
        self.target_labels = self.person_labels | self.weapon_labels

    def detect(self, frame: np.ndarray) -> Tuple[List[Detection], dict]:
        detections: List[Detection] = []
        raw_results = {
            "persons": [],
            "weapons": [],
            "supported_weapon_labels": sorted(self.weapon_labels),
        }

        results = self.model.predict(
            source=frame,
            conf=self.confidence_threshold,
            verbose=False,
            imgsz=640,
            device="cpu",
        )

        if not results:
            return detections, raw_results

        result = results[0]
        if result.boxes is None:
            return detections, raw_results

        boxes = result.boxes
        for index in range(len(boxes)):
            class_index = int(boxes.cls[index].item())
            class_name = self.class_names.get(class_index)
            if class_name not in self.target_labels:
                continue

            confidence = float(boxes.conf[index].item())
            if confidence < self.confidence_threshold:
                continue

            x1, y1, x2, y2 = boxes.xyxy[index].tolist()
            center = ((x1 + x2) / 2, (y1 + y2) / 2)
            detection = Detection(
                class_name=class_name,
                confidence=confidence,
                bbox=[float(x1), float(y1), float(x2), float(y2)],
                center=(float(center[0]), float(center[1])),
            )
            detections.append(detection)

            payload = {
                "class": class_name,
                "bbox": detection.bbox,
                "confidence": confidence,
                "center": detection.center,
            }
            if class_name in self.person_labels:
                raw_results["persons"].append(payload)
            else:
                raw_results["weapons"].append(payload)

        return detections, raw_results

    def annotate_frame(
        self,
        frame: np.ndarray,
        detections: List[Detection],
        threat_level: str = "SAFE",
        summary: str = "",
    ) -> np.ndarray:
        annotated = frame.copy()
        threat_colors = {
            "SAFE": (52, 211, 153),
            "LOW": (34, 211, 238),
            "MEDIUM": (251, 191, 36),
            "HIGH": (244, 63, 94),
        }
        banner_color = threat_colors.get(threat_level, (148, 163, 184))

        cv2.rectangle(annotated, (0, 0), (annotated.shape[1], 34), banner_color, -1)
        banner_text = summary or f"Threat level: {threat_level}"
        cv2.putText(
            annotated,
            banner_text[:90],
            (12, 22),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (15, 23, 42),
            2,
        )

        for detection in detections:
            x1, y1, x2, y2 = map(int, detection.bbox)
            is_person = detection.class_name in self.person_labels
            color = (16, 185, 129) if is_person else (239, 68, 68)

            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)
            label = f"{detection.class_name} {detection.confidence:.2f}"
            cv2.putText(
                annotated,
                label,
                (x1, max(22, y1 - 8)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                color,
                2,
            )

        return annotated
