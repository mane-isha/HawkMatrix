
from fastapi import FastAPI, HTTPException
from uuid import uuid4
from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
from app.database import supabase
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(title="HawkMatrix API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Alert Models

class Alert(BaseModel):
    title: str
    message: str

    incident_id: Optional[str] = None
    detection_id: Optional[str] = None
    risk_assessment_id: Optional[str] = None
    camera_id: Optional[str] = None
    created_by: Optional[str] = None

    alert_type: str = "safety"

    audience: Literal["internal", "public", "both"] = "internal"

    risk_level: Literal[
        "low", "medium", "high", "critical"
    ] = "medium"

    status: Literal[
        "new", "acknowledged", "resolved", "cancelled"
    ] = "new"

    published_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None


class AlertUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None

    audience: Optional[
        Literal["internal", "public", "both"]
    ] = None

    risk_level: Optional[
        Literal["low", "medium", "high", "critical"]
    ] = None

    status: Optional[
        Literal["new", "acknowledged", "resolved", "cancelled"]
    ] = None

    acknowledged_by: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None

# Incident Model
class Incident(BaseModel):
    title: str
    description: str
    incident_type: str

    severity: Literal["low", "medium", "high", "critical"] = "medium"
    source: Literal["citizen", "ai", "manual"] = "citizen"
    status: Literal[
        "detected", "reported", "under_review", "confirmed",
        "assigned", "in_progress", "resolved", "closed",
        "false_positive"
    ] = "reported"

    user_id: Optional[str] = None
    location_id: Optional[str] = None
    assigned_to: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    resolution_notes: Optional[str] = None
    resolved_at: Optional[datetime] = None


# Incident Update Model
class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    incident_type: Optional[str] = None
    severity: Optional[Literal["low", "medium", "high", "critical"]] = None
    source: Optional[Literal["citizen", "ai", "manual"]] = None
    status: Optional[Literal[
        "detected", "reported", "under_review", "confirmed",
        "assigned", "in_progress", "resolved", "closed",
        "false_positive"
    ]] = None
    user_id: Optional[str] = None
    location_id: Optional[str] = None
    assigned_to: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    resolution_notes: Optional[str] = None
    resolved_at: Optional[datetime] = None



class RiskAssessment(BaseModel):
    incident_id: Optional[str] = None
    detection_id: Optional[str] = None
    camera_id: Optional[str] = None
    location_id: Optional[str] = None
    risk_score: float = Field(ge=0, le=100)
    risk_reason: Optional[str] = None
    recommended_action: Optional[str] = None



# Bounding Box Details
class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float
    label: str
    confidence: float = Field(ge=0, le=1)


# Detection Event Details
class DetectionEvent(BaseModel):
    camera_id: str
    location_id: str
    frame_id: str = Field(default_factory=lambda: str(uuid4()))
    zone_id: Optional[str] = None
    incident_id: Optional[str] = None

    event_type: Literal[
        "person_detected", "crowd_congestion", "stampede_risk",
        "fire_detected", "smoke_detected", "unusual_activity"
    ]

    confidence_score: float = Field(ge=0, le=1)
    object_count: int = Field(ge=0)
    bounding_boxes: list[BoundingBox]
    model_version: str
    captured_at: datetime
    processing_status: Literal["pending", "processed", "failed"] = "pending"


# Home API
@app.get("/")
def home():
    return {"message": "Welcome to HawkMatrix!"}


# Health API
@app.get("/health")
def health():
    return {"status": "running"}


# Detection API
@app.post("/api/detections")
def receive_detection(detection: DetectionEvent):
    detection_data = detection.model_dump(mode="json")

    try:
        response = (
            supabase.table("detection_events")
            .insert(detection_data)
            .execute()
        )

        return {
            "success": True,
            "message": "Detection saved successfully",
            "data": response.data[0] if response.data else detection_data
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to save detection in Supabase"
        )



# Risk Assessment API
@app.post("/api/risk-assessments")
def create_risk_assessment(risk: RiskAssessment):

    if risk.risk_score <= 30:
        risk_level = "low"
        action = "Continue monitoring"

    elif risk.risk_score <= 60:
        risk_level = "medium"
        action = "Increase monitoring"

    elif risk.risk_score <= 80:
        risk_level = "high"
        action = "Alert authorities"

    else:
        risk_level = "critical"
        action = "Immediate emergency response required"

    risk_data = risk.model_dump(
        mode="json",
        exclude_none=True
    )

    risk_data["risk_level"] = risk_level
    risk_data["recommended_action"] = (
        risk.recommended_action or action
    )

    try:
        response = (
            supabase.table("risk_assessments")
            .insert(risk_data)
            .execute()
        )

        return {
            "success": True,
            "message": "Risk assessment saved successfully",
            "data": response.data[0] if response.data else risk_data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Risk assessment failed: {str(e)}"
        )




# Create Incident API
@app.post("/api/incidents")
def create_incident(incident: Incident):
    incident_data = incident.model_dump(
        mode="json",
        exclude_none=True
    )

    try:
        response = (
            supabase.table("incidents")
            .insert(incident_data)
            .execute()
        )

        return {
            "success": True,
            "message": "Incident created successfully",
            "data": response.data[0] if response.data else None
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to create incident in Supabase"
        )


# Get All Incidents API
@app.get("/api/incidents")
def get_all_incidents():
    try:
        response = (
            supabase.table("incidents")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "success": True,
            "total": len(response.data),
            "data": response.data
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch incidents from Supabase"
        )


# Get Incident By ID API
@app.get("/api/incidents/{incident_id}")
def get_incident(incident_id: str):
    try:
        response = (
            supabase.table("incidents")
            .select("*")
            .eq("id", incident_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Incident not found"
            )

        return {"success": True, "data": response.data[0]}

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch incident"
        )


# Update Incident API
@app.patch("/api/incidents/{incident_id}")
def update_incident(incident_id: str, incident: IncidentUpdate):
    update_data = incident.model_dump(
        mode="json",
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    try:
        response = (
            supabase.table("incidents")
            .update(update_data)
            .eq("id", incident_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Incident not found"
            )

        return {
            "success": True,
            "message": "Incident updated successfully",
            "data": response.data[0]
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to update incident"
        )
    
# Get All Detection Events API
@app.get("/api/detections")
def get_all_detections():
    try:
        response = (
            supabase.table("detection_events")
            .select("*")
            .order("captured_at", desc=True)
            .execute()
        )

        return {
            "success": True,
            "total": len(response.data),
            "data": response.data
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch detection events"
        )

# ==============================
# ALERT APIs
# ==============================

# Create Alert API
@app.post("/api/alerts")
def create_alert(alert: Alert):
    alert_data = alert.model_dump(
        mode="json",
        exclude_none=True
    )

    try:
        response = (
            supabase.table("alerts")
            .insert(alert_data)
            .execute()
        )

        return {
            "success": True,
            "message": "Alert created successfully",
            "data": response.data[0] if response.data else None
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create alert: {str(e)}"
        )


# Get All Alerts API
@app.get("/api/alerts")
def get_all_alerts():
    try:
        response = (
            supabase.table("alerts")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "success": True,
            "total": len(response.data),
            "data": response.data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch alerts: {str(e)}"
        )


# Get Alert By ID API
@app.get("/api/alerts/{alert_id}")
def get_alert(alert_id: str):
    try:
        response = (
            supabase.table("alerts")
            .select("*")
            .eq("id", alert_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Alert not found"
            )

        return {
            "success": True,
            "data": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch alert: {str(e)}"
        )


# Update Alert API
@app.patch("/api/alerts/{alert_id}")
def update_alert(alert_id: str, alert: AlertUpdate):
    update_data = alert.model_dump(
        mode="json",
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    try:
        response = (
            supabase.table("alerts")
            .update(update_data)
            .eq("id", alert_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Alert not found"
            )

        return {
            "success": True,
            "message": "Alert updated successfully",
            "data": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update alert: {str(e)}"
        )
