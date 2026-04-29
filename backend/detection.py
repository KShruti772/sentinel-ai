#!/usr/bin/env python3
"""Compatibility wrapper for the root SentinelAI detector."""

import importlib.util
from pathlib import Path


ROOT_DETECTOR = Path(__file__).resolve().parents[1] / "detection.py"


def load_root_detector():
    spec = importlib.util.spec_from_file_location("sentinelai_root_detection", ROOT_DETECTOR)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


if __name__ == "__main__":
    raise SystemExit(load_root_detector().main())
