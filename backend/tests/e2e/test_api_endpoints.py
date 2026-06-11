import pytest
from fastapi.testclient import TestClient
from backend.main import app

# NOTE: App must be initialized. Assumes a mock or real FastAPI object exists at backend.main.app
client = TestClient(app)

def test_api_unauthorized_access_rejected():
    """
    E2E TEST: Validates that the global FastAPI Bearer Token dependencies 
    block unauthorized traffic from the Angular Frontend.
    """
    # Attempting to POST without a JWT Bearer Token
    response = client.post("/api/v1/projects/", json={
        "name": "Secret Pharma Project",
        "description": "Oncology Trial"
    })
    
    # Expect standard 403 Forbidden because `get_current_user` failed
    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}

def test_api_health_check():
    """
    E2E TEST: Verifies the App Insights / Azure Monitor readiness probe.
    """
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json().get("status") == "healthy"
