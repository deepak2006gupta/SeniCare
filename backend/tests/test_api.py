from fastapi.testclient import TestClient

from app.main import app


def test_demo_endpoint() -> None:
    with TestClient(app) as client:
        response = client.post("/api/demo/run")

    assert response.status_code == 200
    payload = response.json()
    assert payload["healthResult"]["risk"] == "HIGH"
    assert payload["safetyResult"]["risk"] == "HIGH"
    assert payload["decision"]["priority"] == "CRITICAL"
    assert payload["notification"]["status"] == "SIMULATED"
