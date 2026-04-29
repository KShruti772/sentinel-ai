from fastapi import APIRouter
from typing import Dict

router = APIRouter(prefix="/api/health", tags=["health"])


@router.get("/")
async def health_check() -> Dict[str, str]:
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "SentinelAI Backend",
        "version": "1.0.0"
    }
