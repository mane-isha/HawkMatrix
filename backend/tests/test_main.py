
from fastapi.testclient import TestClient
from app.main import app
from unittest.mock import patch

client = TestClient(app)


def test_home():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "Welcome to HawkMatrix!"


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_create_incident():
    payload = {
        "title": "Crowd congestion",
        "description": "High crowd density detected",
        "incident_type": "crowd_congestion",
        "severity": "high",
        "source": "ai",
        "status": "reported"
    }

    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.insert.return_value.execute.return_value.data = [
            {"id": "test-id-123", **payload}
        ]

        response = client.post("/api/incidents", json=payload)

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["title"] == "Crowd congestion"


def test_get_all_incidents():
    records = [
        {"id": "test-id-123", "title": "Crowd congestion"}
    ]

    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.select.return_value.order.return_value.execute.return_value.data = records

        response = client.get("/api/incidents")

    assert response.status_code == 200
    assert response.json()["total"] == 1


def test_get_incident_by_id():
    record = {"id": "test-id-123", "title": "Crowd congestion"}

    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.select.return_value.eq.return_value.execute.return_value.data = [
            record
        ]

        response = client.get("/api/incidents/test-id-123")

    assert response.status_code == 200
    assert response.json()["data"]["id"] == "test-id-123"


def test_update_incident():
    updated_record = {
        "id": "test-id-123",
        "title": "Updated crowd incident"
    }

    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.update.return_value.eq.return_value.execute.return_value.data = [
            updated_record
        ]

        response = client.patch(
            "/api/incidents/test-id-123",
            json={"title": "Updated crowd incident"}
        )

    assert response.status_code == 200
    assert response.json()["data"]["title"] == "Updated crowd incident"


def test_incident_not_found():
    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.select.return_value.eq.return_value.execute.return_value.data = []

        response = client.get("/api/incidents/unknown-id")

    assert response.status_code == 404


def test_invalid_incident():
    payload = {
        "title": "Invalid incident",
        "description": "Invalid severity",
        "incident_type": "crowd_congestion",
        "severity": "extreme"
    }

    response = client.post("/api/incidents", json=payload)

    assert response.status_code == 422


def test_create_detection():
    payload = {
        "camera_id": "CAM001",
        "location_id": "LOC001",
        "event_type": "person_detected",
        "confidence_score": 0.95,
        "object_count": 1,
        "bounding_boxes": [
            {
                "x": 10,
                "y": 20,
                "width": 100,
                "height": 150,
                "label": "person",
                "confidence": 0.95
            }
        ],
        "model_version": "YOLOv8",
        "captured_at": "2026-11-05T10:30:00",
        "processing_status": "pending"
    }

    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.insert.return_value.execute.return_value.data = [
            {"event_type": "person_detected"}
        ]

        response = client.post("/api/detections", json=payload)

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["event_type"] == "person_detected"



def test_risk_assessment_low():
    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.insert.return_value.execute.return_value.data = []

        response = client.post("/api/risk-assessments", json={
            "camera_id": "CAM001",
            "risk_score": 20
        })

    assert response.status_code == 200
    assert response.json()["data"]["risk_level"] == "low"


def test_risk_assessment_medium():
    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.insert.return_value.execute.return_value.data = []

        response = client.post("/api/risk-assessments", json={
            "camera_id": "CAM001",
            "risk_score": 50
        })

    assert response.status_code == 200
    assert response.json()["data"]["risk_level"] == "medium"


def test_risk_assessment_high():
    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.insert.return_value.execute.return_value.data = []

        response = client.post("/api/risk-assessments", json={
            "camera_id": "CAM001",
            "risk_score": 75
        })

    assert response.status_code == 200
    assert response.json()["data"]["risk_level"] == "high"


def test_risk_assessment_critical():
    with patch("app.main.supabase") as mock_db:
        mock_db.table.return_value.insert.return_value.execute.return_value.data = []

        response = client.post("/api/risk-assessments", json={
            "camera_id": "CAM001",
            "risk_score": 90
        })

    assert response.status_code == 200
    assert response.json()["data"]["risk_level"] == "critical"
