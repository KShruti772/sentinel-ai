from typing import List, Optional

from fastapi import APIRouter, HTTPException

from ..models.user import LocationUpdate, PublicUser, UserCreate, UserLogin, UserRole
from ..services.staff_manager import StaffManager


auth_router = APIRouter(tags=["auth"])
staff_manager: Optional[StaffManager] = None


def set_staff_manager(manager: StaffManager):
    global staff_manager
    staff_manager = manager


@auth_router.post("/api/register", response_model=PublicUser)
@auth_router.post("/register", response_model=PublicUser)
async def register(payload: UserCreate):
    if staff_manager is None:
        raise HTTPException(status_code=500, detail="Staff manager not initialized")
    try:
        return staff_manager.register(payload)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc))


@auth_router.post("/api/login", response_model=PublicUser)
@auth_router.post("/login", response_model=PublicUser)
async def login(payload: UserLogin):
    if staff_manager is None:
        raise HTTPException(status_code=500, detail="Staff manager not initialized")

    user = staff_manager.login(payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return user


@auth_router.post("/api/update-location", response_model=PublicUser)
async def update_location(payload: LocationUpdate):
    if staff_manager is None:
        raise HTTPException(status_code=500, detail="Staff manager not initialized")

    user = staff_manager.update_location(payload.user_id, payload.latitude, payload.longitude)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@auth_router.get("/api/users", response_model=List[PublicUser])
async def list_users(role: Optional[UserRole] = None):
    if staff_manager is None:
        raise HTTPException(status_code=500, detail="Staff manager not initialized")
    return staff_manager.list_users(role=role)
