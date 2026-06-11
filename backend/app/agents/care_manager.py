from app.models import AgentResult, CareDecision, Priority, RiskLevel


def make_care_decision(
    health: AgentResult, safety: AgentResult
) -> CareDecision:
    if health.risk == RiskLevel.HIGH and safety.risk == RiskLevel.HIGH:
        return CareDecision(
            priority=Priority.CRITICAL,
            action="NOTIFY_FAMILY",
            recommendation="Arrange an immediate caregiver visit.",
            reasons=[
                "High health risk and high fall risk were detected together"
            ],
        )

    if RiskLevel.HIGH in (health.risk, safety.risk):
        return CareDecision(
            priority=Priority.URGENT,
            action="NOTIFY_FAMILY",
            recommendation="Contact the family and arrange a prompt check-in.",
            reasons=["At least one agent detected a high risk"],
        )

    if RiskLevel.MEDIUM in (health.risk, safety.risk):
        return CareDecision(
            priority=Priority.WATCH,
            action="SCHEDULE_CHECK_IN",
            recommendation="Schedule a caregiver check-in and continue monitoring.",
            reasons=["At least one agent detected an emerging risk"],
        )

    return CareDecision(
        priority=Priority.ROUTINE,
        action="MONITOR",
        recommendation="Continue the current care plan and routine monitoring.",
        reasons=["No elevated risks were detected"],
    )
