import hashlib
import hmac
import math
import os
import uuid
from datetime import datetime
from typing import List, Optional

from ..models.user import PublicUser, User, UserCreate, UserRole, to_public_user
from .database import get_connection


class StaffManager:
    """
    SQLite-backed user registry, authentication, live location updates,
    and nearest responder lookup.
    """

    def __init__(self):
        self.camera_locations = {
            "Camera-1": (
                float(os.getenv("SENTINEL_CAMERA_LAT", "0")),
                float(os.getenv("SENTINEL_CAMERA_LON", "0")),
            )
        }

    def _hash_password(self, password: str, salt: Optional[str] = None) -> str:
        salt = salt or os.urandom(16).hex()
        digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000)
        return f"{salt}${digest.hex()}"

    def _verify_password(self, password: str, stored_hash: str) -> bool:
        try:
            salt, expected = stored_hash.split("$", 1)
        except ValueError:
            return False
        actual = self._hash_password(password, salt).split("$", 1)[1]
        return hmac.compare_digest(actual, expected)

    def _row_to_user(self, row) -> User:
        return User(
            id=row["id"],
            name=row["name"],
            email=row["email"],
            role=UserRole(row["role"]),
            phone=row["phone"],
            latitude=float(row["latitude"]),
            longitude=float(row["longitude"]),
            assigned_zone=row["assigned_zone"],
            password_hash=row["password_hash"],
            is_active=bool(row["is_active"]),
        )

    def register(self, payload: UserCreate) -> PublicUser:
        now = datetime.utcnow().isoformat()
        user_id = str(uuid.uuid4())
        password_hash = self._hash_password(payload.password)
        with get_connection() as connection:
            existing = connection.execute(
                "SELECT id FROM users WHERE email = ?",
                (str(payload.email).lower(),),
            ).fetchone()
            if existing:
                raise ValueError("Email already registered")

            connection.execute(
                """
                INSERT INTO users (
                    id, name, email, password_hash, role, phone, latitude, longitude,
                    assigned_zone, is_active, created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    payload.name,
                    str(payload.email).lower(),
                    password_hash,
                    payload.role.value,
                    payload.phone,
                    payload.latitude,
                    payload.longitude,
                    payload.assigned_zone,
                    1 if payload.is_active else 0,
                    now,
                    now,
                ),
            )

            row = connection.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return to_public_user(self._row_to_user(row))

    def login(self, email: str, password: str) -> Optional[PublicUser]:
        with get_connection() as connection:
            row = connection.execute(
                "SELECT * FROM users WHERE email = ? AND is_active = 1",
                (str(email).lower(),),
            ).fetchone()
        if not row:
            return None
        user = self._row_to_user(row)
        if not self._verify_password(password, user.password_hash):
            return None
        return to_public_user(user)

    def update_location(self, user_id: str, latitude: float, longitude: float) -> Optional[PublicUser]:
        with get_connection() as connection:
            connection.execute(
                """
                UPDATE users
                SET latitude = ?, longitude = ?, updated_at = ?
                WHERE id = ? AND is_active = 1
                """,
                (latitude, longitude, datetime.utcnow().isoformat(), user_id),
            )
            row = connection.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return to_public_user(self._row_to_user(row)) if row else None

    def list_users(self, role: Optional[UserRole] = None) -> List[PublicUser]:
        query = "SELECT * FROM users"
        params = []
        if role:
            query += " WHERE role = ?"
            params.append(role.value)
        query += " ORDER BY created_at DESC"
        with get_connection() as connection:
            rows = connection.execute(query, params).fetchall()
        return [to_public_user(self._row_to_user(row)) for row in rows]

    def get_user(self, user_id: str) -> Optional[PublicUser]:
        with get_connection() as connection:
            row = connection.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return to_public_user(self._row_to_user(row)) if row else None

    def get_alert_location(
        self,
        zone: str,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
    ) -> tuple[float, float]:
        if latitude is not None and longitude is not None:
            return latitude, longitude
        return self.camera_locations.get(zone, self.camera_locations["Camera-1"])

    def find_nearest_staff(
        self,
        zone: str,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
    ) -> Optional[PublicUser]:
        with get_connection() as connection:
            rows = connection.execute(
                "SELECT * FROM users WHERE role = 'staff' AND is_active = 1"
            ).fetchall()
        staff = [self._row_to_user(row) for row in rows]
        if not staff:
            return None

        alert_lat, alert_lon = self.get_alert_location(zone, latitude, longitude)
        same_zone = [user for user in staff if user.assigned_zone == zone]
        candidates = same_zone or staff

        nearest = min(
            candidates,
            key=lambda user: math.sqrt((alert_lat - user.latitude) ** 2 + (alert_lon - user.longitude) ** 2),
        )
        return to_public_user(nearest)
