from datetime import datetime, timezone
from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class Priority(str, Enum):
    ROUTINE = "ROUTINE"
    WATCH = "WATCH"
    URGENT = "URGENT"
    CRITICAL = "CRITICAL"


class BloodPressure(BaseModel):
    systolic: int = Field(ge=60, le=260)
    diastolic: int = Field(ge=30, le=160)


class HealthInput(BaseModel):
    heartRate: int = Field(ge=30, le=240)
    bloodPressure: BloodPressure
    medicationTaken: bool


class SafetyInput(BaseModel):
    steps: int = Field(ge=0, le=100000)
    walkingSpeed: float = Field(ge=0, le=4)


class AssessmentRequest(BaseModel):
    elderId: int = 1
    health: HealthInput
    safety: SafetyInput


class AgentResult(BaseModel):
    agent: str
    risk: RiskLevel
    reasons: list[str]
    evaluatedAt: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class CareDecision(BaseModel):
    priority: Priority
    action: Literal["MONITOR", "SCHEDULE_CHECK_IN", "NOTIFY_FAMILY"]
    recommendation: str
    reasons: list[str]


class NotificationResult(BaseModel):
    status: Literal["NOT_REQUIRED", "SIMULATED", "SENT", "FAILED", "COOLDOWN"]
    channel: str | None = None
    detail: str | None = None


class AssessmentResponse(BaseModel):
    assessmentId: str
    elderId: int
    health: HealthInput
    safety: SafetyInput
    healthResult: AgentResult
    safetyResult: AgentResult
    decision: CareDecision
    notification: NotificationResult
    createdAt: datetime


class ElderProfile(BaseModel):
    id: int
    name: str
    age: int
    familyEmail: str
    emergencyContact: str
