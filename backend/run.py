#!/usr/bin/env python3
"""
SentinelAI backend entry point.

Supports:
    uvicorn run:app --reload
and:
    python run.py
"""

import uvicorn

from app.main import app


if __name__ == "__main__":
    print("Starting SentinelAI Backend...")
    uvicorn.run(
        "run:app",
        host="0.0.0.0",
        port=8000,
        reload=False,
        log_level="info",
        access_log=True,
    )
