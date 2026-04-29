import base64
from typing import Optional

import cv2
import numpy as np


class VideoProcessor:
    """
    Handles video frame resizing, lightweight motion analysis, and preview encoding.
    """

    def __init__(self, target_width: int = 640, target_height: int = 480):
        self.target_width = target_width
        self.target_height = target_height
        self.frame_count = 0
        self.process_frequency = 2
        self.previous_gray_frame: Optional[np.ndarray] = None

    def should_process_frame(self) -> bool:
        should_process = self.frame_count % self.process_frequency == 0
        self.frame_count += 1
        return should_process

    def resize_frame(
        self,
        frame: np.ndarray,
        width: Optional[int] = None,
        height: Optional[int] = None,
    ) -> np.ndarray:
        return cv2.resize(
            frame,
            (width or self.target_width, height or self.target_height),
            interpolation=cv2.INTER_LINEAR,
        )

    def save_frame(self, frame: np.ndarray, output_path: str) -> bool:
        try:
            return bool(cv2.imwrite(output_path, frame))
        except Exception as exc:
            print(f"Error saving frame: {exc}")
            return False

    def analyze_motion(self, frame: np.ndarray) -> float:
        """
        Returns a normalized motion score between 0 and 1.
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        gray = cv2.GaussianBlur(gray, (7, 7), 0)

        if self.previous_gray_frame is None:
            self.previous_gray_frame = gray
            return 0.0

        delta = cv2.absdiff(self.previous_gray_frame, gray)
        self.previous_gray_frame = gray
        return float(np.mean(delta) / 255.0)

    def encode_preview(self, frame: np.ndarray, quality: int = 65) -> Optional[str]:
        success, buffer = cv2.imencode(
            ".jpg",
            frame,
            [int(cv2.IMWRITE_JPEG_QUALITY), quality],
        )
        if not success:
            return None

        encoded = base64.b64encode(buffer.tobytes()).decode("ascii")
        return f"data:image/jpeg;base64,{encoded}"
