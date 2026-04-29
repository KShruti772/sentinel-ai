#!/usr/bin/env python3
"""
Integration test for SentinelAI dual dashboard alert system.
Tests accept, ignore, and resolve alert flows.
"""

import requests
import json
from datetime import datetime
import sys
import time

BASE_URL = 'http://127.0.0.1:8000'
API_BASE = f'{BASE_URL}/api'

def test_create_alert():
    """Test creating a NEW alert"""
    print("\n" + "="*60)
    print("TEST 1: Create HIGH threat alert")
    print("="*60)
    
    alert_data = {
        'id': f'test_accept_{int(datetime.now().timestamp())}',
        'threat_level': 'HIGH',
        'description': 'Critical intrusion detected at main gate',
        'zone': 'Entrance',
        'timestamp': datetime.now().isoformat(),
        'snapshot_path': None,
        'detections': {'persons': 1, 'weapons': 0}
    }
    
    response = requests.post(f'{API_BASE}/alerts/', json=alert_data)
    print(f"✓ Created alert: {response.status_code}")
    alert = response.json()['alert']
    print(f"  ID: {alert['id']}")
    print(f"  Status: {alert['status']}")
    print(f"  Threat Level: {alert['threat_level']}")
    return alert['id']

def test_accept_alert(alert_id):
    """Test ACCEPTING an alert"""
    print("\n" + "="*60)
    print("TEST 2: Accept alert (staff action)")
    print("="*60)
    
    response = requests.post(f'{API_BASE}/alerts/{alert_id}/accept')
    print(f"✓ Accept response: {response.status_code}")
    alert = response.json()['alert']
    print(f"  Status after accept: {alert['status']}")
    assert alert['status'] == 'ACCEPTED', f"Expected ACCEPTED, got {alert['status']}"
    print(f"  ✅ Alert status is ACCEPTED")

def test_create_second_alert():
    """Test creating another alert for IGNORE test"""
    print("\n" + "="*60)
    print("TEST 3: Create second alert for ignore test")
    print("="*60)
    
    alert_data = {
        'id': f'test_ignore_{int(datetime.now().timestamp())}',
        'threat_level': 'LOW',
        'description': 'False positive animal detection',
        'zone': 'Perimeter',
        'timestamp': datetime.now().isoformat(),
        'snapshot_path': None,
        'detections': {'animals': 1}
    }
    
    response = requests.post(f'{API_BASE}/alerts/', json=alert_data)
    print(f"✓ Created alert: {response.status_code}")
    alert = response.json()['alert']
    print(f"  ID: {alert['id']}")
    print(f"  Status: {alert['status']}")
    return alert['id']

def test_ignore_alert(alert_id):
    """Test IGNORING an alert"""
    print("\n" + "="*60)
    print("TEST 4: Ignore alert (staff action)")
    print("="*60)
    
    response = requests.post(f'{API_BASE}/alerts/{alert_id}/ignore')
    print(f"✓ Ignore response: {response.status_code}")
    alert = response.json()['alert']
    print(f"  Status after ignore: {alert['status']}")
    assert alert['status'] == 'IGNORED', f"Expected IGNORED, got {alert['status']}"
    print(f"  ✅ Alert status is IGNORED")

def test_create_third_alert():
    """Test creating another alert for RESOLVE test"""
    print("\n" + "="*60)
    print("TEST 5: Create third alert for resolve test")
    print("="*60)
    
    alert_data = {
        'id': f'test_resolve_{int(datetime.now().timestamp())}',
        'threat_level': 'HIGH',
        'description': 'Resolved suspicious activity',
        'zone': 'Zone A',
        'timestamp': datetime.now().isoformat(),
        'snapshot_path': None,
        'detections': None
    }
    
    response = requests.post(f'{API_BASE}/alerts/', json=alert_data)
    print(f"✓ Created alert: {response.status_code}")
    alert = response.json()['alert']
    print(f"  ID: {alert['id']}")
    print(f"  Status: {alert['status']}")
    return alert['id']

def test_resolve_alert(alert_id):
    """Test RESOLVING an alert"""
    print("\n" + "="*60)
    print("TEST 6: Resolve alert")
    print("="*60)
    
    response = requests.patch(f'{API_BASE}/alerts/{alert_id}/resolve')
    print(f"✓ Resolve response: {response.status_code}")
    result = response.json()
    print(f"  Response: {result}")
    assert result['success'] == True, "Resolve failed"
    print(f"  ✅ Alert resolved successfully")

def test_get_stats():
    """Test retrieving alert statistics"""
    print("\n" + "="*60)
    print("TEST 7: Get alert statistics")
    print("="*60)
    
    response = requests.get(f'{API_BASE}/stats')
    print(f"✓ Stats response: {response.status_code}")
    stats = response.json()
    
    print(f"  Total alerts: {stats['total_alerts']}")
    print(f"  By status:")
    for status, count in stats['by_status'].items():
        print(f"    {status}: {count}")
    print(f"  By threat level:")
    for level, count in stats['by_level'].items():
        print(f"    {level}: {count}")

def test_get_alerts_filtered():
    """Test retrieving filtered alerts"""
    print("\n" + "="*60)
    print("TEST 8: Get alerts with status filter")
    print("="*60)
    
    response = requests.get(f'{API_BASE}/alerts/', params={'status': 'ACCEPTED', 'limit': 5})
    print(f"✓ Filtered alerts response: {response.status_code}")
    alerts = response.json()
    print(f"  Found {len(alerts)} ACCEPTED alert(s)")
    for alert in alerts[:2]:
        print(f"    - {alert['id']}: {alert['status']}")

def main():
    print("\n" + "🔍 "*20)
    print("SentinelAI Integration Test: Alert Action Flow")
    print("🔍 "*20)
    
    try:
        # Test accept flow
        alert_id_1 = test_create_alert()
        test_accept_alert(alert_id_1)
        
        # Test ignore flow
        alert_id_2 = test_create_second_alert()
        test_ignore_alert(alert_id_2)
        
        # Test resolve flow
        alert_id_3 = test_create_third_alert()
        test_resolve_alert(alert_id_3)
        
        # Test stats and filtering
        test_get_stats()
        test_get_alerts_filtered()
        
        print("\n" + "="*60)
        print("✅ ALL TESTS PASSED!")
        print("="*60)
        print("\nAlert action flows validated:")
        print("  ✓ Accept alert workflow")
        print("  ✓ Ignore alert workflow")
        print("  ✓ Resolve alert workflow")
        print("  ✓ Stats retrieval")
        print("  ✓ Filtered alert retrieval")
        
    except Exception as e:
        print(f"\n❌ TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == '__main__':
    main()
