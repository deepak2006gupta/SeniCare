from app.agents.care_manager import make_care_decision
from app.agents.health_agent import evaluate_health
from app.agents.safety_agent import evaluate_safety
from app.models import HealthInput, Priority, RiskLevel, SafetyInput


def test_demo_inputs_produce_critical_decision() -> None:
    health = evaluate_health(
        HealthInput(
            heartRate=105,
            bloodPressure={"systolic": 160, "diastolic": 100},
            medicationTaken=False,
        )
    )
    safety = evaluate_safety(SafetyInput(steps=100, walkingSpeed=0.5))
    decision = make_care_decision(health, safety)

    assert health.risk == RiskLevel.HIGH
    assert safety.risk == RiskLevel.HIGH
    assert decision.priority == Priority.CRITICAL
    assert decision.action == "NOTIFY_FAMILY"


def test_normal_inputs_remain_routine() -> None:
    health = evaluate_health(
        HealthInput(
            heartRate=72,
            bloodPressure={"systolic": 120, "diastolic": 80},
            medicationTaken=True,
        )
    )
    safety = evaluate_safety(SafetyInput(steps=3200, walkingSpeed=1.1))
    decision = make_care_decision(health, safety)

    assert health.risk == RiskLevel.LOW
    assert safety.risk == RiskLevel.LOW
    assert decision.priority == Priority.ROUTINE
