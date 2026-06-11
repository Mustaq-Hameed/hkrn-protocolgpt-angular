import requests
resp = requests.post("http://127.0.0.1:8000/api/v1/generation/test-recommendation", json={"disease_name": "Stargardt", "target_area": "ENDPOINTS", "context": "Test"})
print(resp.status_code)
print(resp.json())
