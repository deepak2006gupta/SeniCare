from app.models import AgentResult, RiskLevel, SafetyInput


def evaluate_safety(data: SafetyInput) -> AgentResult:
    score = 0
    reasons: list[str] = []

    if data.walkingSpeed < 0.7:
        score += 2
        reasons.append("Walking speed is below 0.7 m/s")
    elif data.walkingSpeed < 0.9:
        score += 1
        reasons.append("Walking speed is below the preferred range")

    if data.steps < 500:
        score += 1
        reasons.append("Activity level is unusually low")

    if score >= 2:
        risk = RiskLevel.HIGH
    elif score == 1:
        risk = RiskLevel.MEDIUM
    else:
        risk = RiskLevel.LOW
        reasons.append("Movement readings are within configured thresholds")

    return AgentResult(agent="Safety Agent", risk=risk, reasons=reasons)
