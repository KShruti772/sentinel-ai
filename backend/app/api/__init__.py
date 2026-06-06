from .alerts import alerts_router, stats_router
from .auth import auth_router
from .health import router as health_router
from .notifications import notifications_router

__all__ = ["alerts_router", "auth_router", "stats_router", "health_router", "notifications_router"]
