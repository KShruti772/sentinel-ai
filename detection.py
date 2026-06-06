#!/usr/bin/env python3
"""
SentinelAI live camera detection runner.

Run order:
    1. cd backend && uvicorn run:app --reload
    2. cd frontend && npm run dev
    3. python detection.py

Press q in the OpenCV window to stop.
"""

import base64
import os
import time
import uuid
from collections import deque
from datetime import datetime, timedelta
from pathlib import Path

import cv2
import requests
from ultralytics import YOLO

import sys


sys.path.insert(0, str((Path(__file__).resolve().parent / "backend").resolve()))
from app.services.ai_service import patch_ultralytics_torch_safe_load


BACKEND_URL = os.getenv("SENTINEL_BACKEND_URL", "http://127.0.0.1:8000")
ALERTS_URL = f"{BACKEND_URL}/api/alerts"
FRAME_ANALYSIS_URL = f"{BACKEND_URL}/api/frame-analysis"
MODEL_PATH = os.getenv("SENTINEL_MODEL", "yolov8n.pt")
ZONE_NAME = os.getenv("SENTINEL_ZONE", "Camera-1")
CAMERA_NAME = os.getenv("SENTINEL_CAMERA", "Camera-1")
CAMERA_LATITUDE = float(os.getenv("SENTINEL_CAMERA_LAT", "12.9716"))
CAMERA_LONGITUDE = float(os.getenv("SENTINEL_CAMERA_LON", "77.5946"))
SNAPSHOTS_DIR = Path("backend") / "snapshots"
SNAPSHOTS_DIR.mkdir(exist_ok=True, parents=True)

PERSON_LABELS = {"person"}
WEAPON_LABELS = {
    "knife",
    "scissors",
    "baseball bat",
    "gun",
    "pistol",
    "rifle",
    "hammer",
    "weapon",
}
OBJECT_LABELS = {"bottle", "cell phone"}
CONFIDENCE_THRESHOLD = float(os.getenv("SENTINEL_CONFIDENCE", "0.45"))
PROCESS_EVERY_N_FRAMES = int(os.getenv("SENTINEL_PROCESS_EVERY", "3"))
ALERT_COOLDOWN = timedelta(seconds=3)
MOTION_THRESHOLD = float(os.getenv("SENTINEL_MOTION_THRESHOLD", "9.0"))
SCENE_CHANGE_THRESHOLD = float(os.getenv("SENTINEL_SCENE_CHANGE_THRESHOLD", "6.0"))
STATIC_FRAME_THRESHOLD = float(os.getenv("SENTINEL_STATIC_FRAME_THRESHOLD", "1.5"))
MOTION_AVERAGING_WINDOW = int(os.getenv("SENTINEL_MOTION_WINDOW", "5"))


def open_camera():
    for backend in (cv2.CAP_DSHOW, cv2.CAP_ANY):
        capture = cv2.VideoCapture(0, backend)
        if capture.isOpened():
            capture.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            capture.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            capture.set(cv2.CAP_PROP_BUFFERSIZE, 1)
            return capture
        capture.release()
    return None


def post_json(url, payload, timeout=1.5):
    try:
        response = requests.post(url, json=payload, timeout=timeout)
        response.raise_for_status()
        return response.json() if response.content else None
    except requests.RequestException as exc:
        print(f"[warn] POST {url} failed: {exc}")
        return None


def encode_preview(frame):
    ok, buffer = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), 72])
    if not ok:
        return None
    return "data:image/jpeg;base64," + base64.b64encode(buffer).decode("ascii")


def extract_detections(model, frame, class_names):
    results = model.predict(
        source=frame,
        conf=CONFIDENCE_THRESHOLD,
        imgsz=640,
        verbose=False,
        device="cpu",
    )
    detections = []

    if not results or results[0].boxes is None:
        return detections

    boxes = results[0].boxes
    for index in range(len(boxes)):
        class_index = int(boxes.cls[index].item())
        class_name = class_names.get(class_index, "").lower()
        if (
            class_name not in PERSON_LABELS
            and class_name not in WEAPON_LABELS
            and class_name not in OBJECT_LABELS
        ):
            continue

        confidence = float(boxes.conf[index].item())
        x1, y1, x2, y2 = boxes.xyxy[index].tolist()
        detections.append(
            {
                "class": class_name,
                "confidence": round(confidence, 4),
                "bbox": [round(float(x1), 2), round(float(y1), 2), round(float(x2), 2), round(float(y2), 2)],
            }
        )

    return detections


def calculate_motion_score(frame, previous_gray):
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (21, 21), 0)
    if previous_gray is None:
        return 0.0, gray

    diff = cv2.absdiff(previous_gray, gray)
    motion_score = float(diff.mean())
    return round(motion_score, 4), gray


def evaluate_threat(detections, motion_score, change_detected):
    persons = [item for item in detections if item["class"] in PERSON_LABELS]
    weapons = [item for item in detections if item["class"] in WEAPON_LABELS]
    objects = [item for item in detections if item["class"] in OBJECT_LABELS]
    weapon_types = sorted({item["class"] for item in weapons})
    fast_movement = motion_score >= MOTION_THRESHOLD and change_detected

    if weapons and fast_movement:
        return {
            "level": "HIGH",
            "title": "High threat movement",
            "reason": f"Aggressive movement with object: {', '.join(weapon_types)}",
            "persons": persons,
            "weapons": weapons,
            "objects": objects,
            "motion_score": motion_score,
        }

    if len(persons) >= 2 and fast_movement:
        return {
            "level": "MEDIUM",
            "title": "Group movement detected",
            "reason": f"Multiple persons with high motion, motion score {motion_score:.2f}",
            "persons": persons,
            "weapons": weapons,
            "objects": objects,
            "motion_score": motion_score,
        }

    return {
        "level": "SAFE",
        "title": "No suspicious activity",
        "reason": "Objects or people are present without suspicious motion",
        "persons": persons,
        "weapons": weapons,
        "objects": objects,
        "motion_score": motion_score,
    }


def draw_overlay(frame, detections, threat):
    colors = {
        "SAFE": (52, 211, 153),
        "LOW": (34, 211, 238),
        "MEDIUM": (251, 191, 36),
        "HIGH": (244, 63, 94),
    }
    color = colors.get(threat["level"], (148, 163, 184))
    annotated = frame.copy()

    cv2.rectangle(annotated, (0, 0), (annotated.shape[1], 36), color, -1)
    cv2.putText(
        annotated,
        f"{CAMERA_NAME} | {threat['level']} | {threat['title']}"[:90],
        (12, 24),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.6,
        (15, 23, 42),
        2,
    )

    for detection in detections:
        x1, y1, x2, y2 = [int(value) for value in detection["bbox"]]
        is_weapon = detection["class"] in WEAPON_LABELS
        is_object = detection["class"] in OBJECT_LABELS
        box_color = (239, 68, 68) if is_weapon else (251, 191, 36) if is_object else (16, 185, 129)
        cv2.rectangle(annotated, (x1, y1), (x2, y2), box_color, 2)
        cv2.putText(
            annotated,
            f"{detection['class']} {detection['confidence']:.2f}",
            (x1, max(24, y1 - 8)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            box_color,
            2,
        )

    return annotated


def should_send_alert(threat, last_alert_at, scene_changed):
    level = threat["level"]
    if level not in {"HIGH", "MEDIUM"} or not scene_changed:
        return False

    now = datetime.now()
    previous = last_alert_at.get("global")
    if previous and now - previous < ALERT_COOLDOWN:
        return False

    last_alert_at["global"] = now
    return True


def send_alert(threat, detections, annotated_frame, scene_changed):
    snapshot_filename = f"alert_{int(time.time())}_{uuid.uuid4().hex[:8]}.jpg"
    snapshot_path = SNAPSHOTS_DIR / snapshot_filename
    cv2.imwrite(str(snapshot_path), annotated_frame)

    alert_payload = {
        "id": str(uuid.uuid4()),
        "threat": threat["level"],
        "threat_level": threat["level"],
        "zone": ZONE_NAME,
        "latitude": CAMERA_LATITUDE,
        "longitude": CAMERA_LONGITUDE,
        "reason": threat["reason"],
        "objects": [item["class"] for item in detections],
        "motion": threat["motion_score"],
        "motion_score": threat["motion_score"],
        "description": threat["reason"],
        "timestamp": datetime.now().isoformat(),
        "snapshot_path": f"/snapshots/{snapshot_filename}",
        "camera_name": CAMERA_NAME,
        "detections": {
            "count": len(detections),
            "persons": len(threat["persons"]),
            "weapons": len(threat["weapons"]),
            "objects": len(threat["objects"]),
            "motion_score": threat["motion_score"],
            "scene_changed": scene_changed,
            "details": detections,
        },
    }
    result = post_json(ALERTS_URL, alert_payload)
    if result:
        print(f"[alert] {threat['level']} {threat['reason']} sent to backend")


def send_frame_analysis(frame_id, threat, detections, annotated_frame, scene_changed):
    post_json(
        FRAME_ANALYSIS_URL,
        {
            "frame_id": frame_id,
            "threat_level": threat["level"],
            "threat": threat["title"],
            "camera_name": CAMERA_NAME,
            "zone": ZONE_NAME,
            "detection_count": len(detections),
            "raw_data": {
                "persons": len(threat["persons"]),
                "weapons": len(threat["weapons"]),
                "objects": len(threat["objects"]),
                "has_person": bool(threat["persons"]),
                "has_weapon": bool(threat["weapons"]),
                "motion_score": threat["motion_score"],
                "scene_changed": scene_changed,
                "detections": detections,
                "model": MODEL_PATH,
            },
            "preview_image": encode_preview(annotated_frame),
            "timestamp": datetime.now().isoformat(),
        },
    )


def main():
    print("Starting SentinelAI real-time detector")
    print(f"Backend: {BACKEND_URL}")
    print(f"Model: {MODEL_PATH}")
    print("Opening laptop camera...")

    capture = open_camera()
    if capture is None:
        print("Unable to open laptop camera.")
        return 1

    patch_ultralytics_torch_safe_load()
    model = YOLO(MODEL_PATH)
    model.to("cpu")
    class_names = {int(index): name.lower() for index, name in model.names.items()}
    available_weapons = sorted(WEAPON_LABELS.intersection(class_names.values()))
    available_objects = sorted(OBJECT_LABELS.intersection(class_names.values()))
    print(f"Detecting person plus supported weapon labels: {available_weapons or 'none in this model'}")
    print(f"Tracking object labels: {available_objects or 'none in this model'}")

    frame_id = 0
    last_alert_at = {}
    last_annotated = None
    previous_gray = None
    motion_history = deque(maxlen=MOTION_AVERAGING_WINDOW)

    try:
        while True:
            ok, frame = capture.read()
            if not ok or frame is None:
                time.sleep(0.1)
                continue

            frame = cv2.resize(frame, (640, 480))

            if frame_id % PROCESS_EVERY_N_FRAMES == 0:
                raw_motion_score, previous_gray = calculate_motion_score(frame, previous_gray)
                motion_history.append(raw_motion_score)
                motion_score = round(sum(motion_history) / len(motion_history), 4)
                scene_changed = motion_score >= SCENE_CHANGE_THRESHOLD

                if motion_score < STATIC_FRAME_THRESHOLD:
                    detections = []
                    threat = {
                        "level": "SAFE",
                        "title": "Static frame ignored",
                        "reason": "No meaningful motion in frame",
                        "persons": [],
                        "weapons": [],
                        "objects": [],
                        "motion_score": motion_score,
                    }
                else:
                    detections = extract_detections(model, frame, class_names)
                    threat = evaluate_threat(detections, motion_score, scene_changed)

                last_annotated = draw_overlay(frame, detections, threat)

                send_frame_analysis(frame_id, threat, detections, last_annotated, scene_changed)
                if should_send_alert(threat, last_alert_at, scene_changed):
                    send_alert(threat, detections, last_annotated, scene_changed)

            cv2.imshow("SentinelAI Live Detection", last_annotated if last_annotated is not None else frame)
            frame_id += 1

            if cv2.waitKey(1) & 0xFF == ord("q"):
                break
    finally:
        capture.release()
        cv2.destroyAllWindows()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
