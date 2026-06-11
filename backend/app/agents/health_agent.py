from app.models import AgentResult, HealthInput, RiskLevel


def evaluate_health(data: HealthInput) -> AgentResult:
    score = 0
    reasons: list[str] = []

    if data.heartRate > 100:
        score += 2
        reasons.append("Heart rate exceeds 100 BPM")
    elif data.heartRate > 90:
        score += 1
        reasons.append("Heart rate is elevated")

    if data.bloodPressure.systolic > 150 or data.bloodPressure.diastolic > 95:
        score += 2
        reasons.append("Blood pressure exceeds the high-risk threshold")
    elif (
        data.bloodPressure.systolic > 135
        or data.bloodPressure.diastolic > 85
    ):
        score += 1
        reasons.append("Blood pressure is elevated")

    if not data.medicationTaken:
        score += 1
        reasons.append("Scheduled medication was missed")

    if score >= 3:
        risk = RiskLevel.HIGH
    elif score >= 1:
        risk = RiskLevel.MEDIUM
    else:
        risk = RiskLevel.LOW
        reasons.append("Health readings are within configured thresholds")

    return AgentResult(agent="Health Agent", risk=risk, reasons=reasons)
