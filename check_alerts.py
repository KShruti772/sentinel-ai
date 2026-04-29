import requests

response = requests.get('http://127.0.0.1:8000/api/alerts')
alerts = response.json()
print('Current alerts in system:', len(alerts))
if alerts:
    for i, alert in enumerate(alerts[:3]):
        print(f'{i+1}. {alert.get("description", "N/A")} - {alert.get("threat_level", "N/A")}')