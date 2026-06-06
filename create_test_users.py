#!/usr/bin/env python3
"""
Create test users for SentinelAI
"""

import httpx
import json

def create_test_users():
    users = [
        {
            'name': 'Admin User',
            'email': 'admin@test.com',
            'password': 'admin123',
            'role': 'admin',
            'phone': '+1234567890',
            'lat': 12.9716,
            'long': 77.5946,
            'assigned_zone': 'Camera-1'
        },
        {
            'name': 'Staff User 1',
            'email': 'staff1@test.com',
            'password': 'staff123',
            'role': 'staff',
            'phone': '+1234567891',
            'lat': 12.9716,
            'long': 77.5946,
            'assigned_zone': 'Camera-1'
        },
        {
            'name': 'Staff User 2',
            'email': 'staff2@test.com',
            'password': 'staff123',
            'role': 'staff',
            'phone': '+1234567892',
            'lat': 12.9720,
            'long': 77.5950,
            'assigned_zone': 'North Gate'
        }
    ]

    for user in users:
        try:
            response = httpx.post('http://localhost:8000/api/register', json=user)
            print(f'Registered {user["name"]}: {response.status_code}')
            if response.status_code != 200:
                print(f'  Error: {response.text}')
        except Exception as e:
            print(f'Failed to register {user["name"]}: {e}')

if __name__ == "__main__":
    create_test_users()