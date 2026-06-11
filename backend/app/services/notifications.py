import os
import smtplib
import time
from email.message import EmailMessage

from app.models import (
    AgentResult,
    CareDecision,
    ElderProfile,
    NotificationResult,
)

_last_alert: dict[int, float] = {}


def notify_family(
    elder: ElderProfile,
    health: AgentResult,
    safety: AgentResult,
    decision: CareDecision,
) -> NotificationResult:
    if decision.action != "NOTIFY_FAMILY":
        return NotificationResult(status="NOT_REQUIRED")

    cooldown = int(os.getenv("ALERT_COOLDOWN_SECONDS", "300"))
    now = time.time()
    if now - _last_alert.get(elder.id, 0) < cooldown:
        return NotificationResult(
            status="COOLDOWN",
            channel="email",
            detail="A recent alert already notified the family",
        )

    mode = os.getenv("NOTIFICATION_MODE", "SIMULATION").upper()
    if mode != "LIVE":
        _last_alert[elder.id] = now
        return NotificationResult(
            status="SIMULATED",
            channel="email",
            detail="Family notification simulated successfully",
        )

    try:
        recipient = os.getenv("FAMILY_EMAIL") or elder.familyEmail
        message = EmailMessage()
        message["Subject"] = f"{decision.priority.value} ElderCare Alert"
        message["From"] = os.environ["SMTP_FROM"]
        message["To"] = recipient
        message.set_content(
            f"""ELDERCARE ALERT

Patient: {elder.name}
Health Risk: {health.risk.value}
Fall Risk: {safety.risk.value}

Recommendation:
{decision.recommendation}
"""
        )

        with smtplib.SMTP(
            os.getenv("SMTP_HOST", "smtp.gmail.com"),
            int(os.getenv("SMTP_PORT", "587")),
        ) as server:
            server.starttls()
            server.login(
                os.environ["SMTP_USERNAME"], os.environ["SMTP_PASSWORD"]
            )
            server.send_message(message)

        _last_alert[elder.id] = now
        return NotificationResult(
            status="SENT", channel="email", detail=f"Alert sent to {recipient}"
        )
    except Exception as exc:
        return NotificationResult(
            status="FAILED",
            channel="email",
            detail=f"Email delivery failed: {exc}",
        )


def reset_alert_cooldown() -> None:
    _last_alert.clear()
