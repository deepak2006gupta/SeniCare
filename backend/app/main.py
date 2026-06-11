import asyncio
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.agents.care_manager import make_care_decision
from app.agents.health_agent import evaluate_health
from app.agents.safety_agent import evaluate_safety
from app.database import get_assessments, initialize_database, save_assessment
from app.models import (
    AssessmentRequest,
    AssessmentResponse,
    ElderProfile,
    HealthInput,
    SafetyInput,
)
from app.services.notifications import notify_family, reset_alert_cooldown
from app.services.websockets import manager

load_dotenv()

ELDERS = {
    1: ElderProfile(
        id=1,
        name="Deepak Gupta",
        age=75,
        familyEmail="family@example.com",
        emergencyContact="+91 90000 00000",
    )
}


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="ElderCare AI API",
    version="1.0.0",
    description="Explainable multi-agent elder care decision prototype.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_elder(elder_id: int) -> ElderProfile:
    elder = ELDERS.get(elder_id)
    if not elder:
        raise HTTPException(status_code=404, detail="Elder not found")
    return elder


async def process_assessment(
    request: AssessmentRequest,
) -> AssessmentResponse:
    elder = get_elder(request.elderId)
    health_result, safety_result = await asyncio.gather(
        asyncio.to_thread(evaluate_health, request.health),
        asyncio.to_thread(evaluate_safety, request.safety),
    )
    decision = make_care_decision(health_result, safety_result)
    notification = await asyncio.to_thread(
        notify_family, elder, health_result, safety_result, decision
    )
    assessment = AssessmentResponse(
        assessmentId=str(uuid4()),
        elderId=request.elderId,
        health=request.health,
        safety=request.safety,
        healthResult=health_result,
        safetyResult=safety_result,
        decision=decision,
        notification=notification,
        createdAt=datetime.now(timezone.utc),
    )
    save_assessment(assessment)
    await manager.broadcast(
        request.elderId,
        {"type": "assessment.completed", "data": assessment.model_dump(mode="json")},
    )
    return assessment


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/elders/{elder_id}", response_model=ElderProfile)
def read_elder(elder_id: int) -> ElderProfile:
    return get_elder(elder_id)


@app.get("/api/elders/{elder_id}/assessments")
def read_assessments(elder_id: int) -> list[dict]:
    get_elder(elder_id)
    return get_assessments(elder_id)


@app.post("/api/assessments", response_model=AssessmentResponse)
async def create_assessment(
    request: AssessmentRequest,
) -> AssessmentResponse:
    return await process_assessment(request)


@app.post("/api/demo/run", response_model=AssessmentResponse)
async def run_demo() -> AssessmentResponse:
    reset_alert_cooldown()
    request = AssessmentRequest(
        elderId=1,
        health=HealthInput(
            heartRate=105,
            bloodPressure={"systolic": 160, "diastolic": 100},
            medicationTaken=False,
        ),
        safety=SafetyInput(steps=100, walkingSpeed=0.5),
    )
    return await process_assessment(request)


@app.websocket("/ws/elders/{elder_id}")
async def elder_updates(websocket: WebSocket, elder_id: int) -> None:
    await manager.connect(elder_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(elder_id, websocket)
