import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[2] / "sentinelai.db"


def get_connection():
    connection = sqlite3.connect(DB_PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA journal_mode=MEMORY")
    connection.execute("PRAGMA temp_store=MEMORY")
    return connection


def init_database():
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('admin', 'staff')),
                phone TEXT NOT NULL,
                latitude REAL NOT NULL DEFAULT 0,
                longitude REAL NOT NULL DEFAULT 0,
                assigned_zone TEXT NOT NULL DEFAULT 'Camera-1',
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS alerts (
                id TEXT PRIMARY KEY,
                threat TEXT,
                threat_level TEXT NOT NULL,
                reason TEXT,
                zone TEXT NOT NULL,
                latitude REAL,
                longitude REAL,
                status TEXT NOT NULL DEFAULT 'NEW',
                assigned_to TEXT,
                timestamp TEXT NOT NULL,
                description TEXT,
                snapshot_path TEXT,
                detections_json TEXT,
                camera_name TEXT,
                assigned_staff_json TEXT,
                FOREIGN KEY (assigned_to) REFERENCES users(id)
            )
            """
        )
