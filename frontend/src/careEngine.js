export function evaluateHealth(input) {
  let score = 0;
  const reasons = [];

  if (input.heartRate > 100) {
    score += 2;
    reasons.push("Heart rate exceeds 100 BPM");
  } else if (input.heartRate > 90) {
    score += 1;
    reasons.push("Heart rate is elevated");
  }

  if (
    input.bloodPressure.systolic > 150 ||
    input.bloodPressure.diastolic > 95
  ) {
    score += 2;
    reasons.push("Blood pressure exceeds the high-risk threshold");
  } else if (
    input.bloodPressure.systolic > 135 ||
    input.bloodPressure.diastolic > 85
  ) {
    score += 1;
    reasons.push("Blood pressure is elevated");
  }

  if (!input.medicationTaken) {
    score += 1;
    reasons.push("Scheduled medication was missed");
  }

  const risk = score >= 3 ? "HIGH" : score >= 1 ? "MEDIUM" : "LOW";
  if (reasons.length === 0) {
    reasons.push("Health readings are within configured thresholds");
  }

  return {
    agent: "Health Agent",
    risk,
    reasons,
    evaluatedAt: new Date().toISOString(),
  };
}

export function evaluateSafety(input) {
  let score = 0;
  const reasons = [];

  if (input.walkingSpeed < 0.7) {
    score += 2;
    reasons.push("Walking speed is below 0.7 m/s");
  } else if (input.walkingSpeed < 0.9) {
    score += 1;
    reasons.push("Walking speed is below the preferred range");
  }

  if (input.steps < 500) {
    score += 1;
    reasons.push("Activity level is unusually low");
  }

  const risk = score >= 2 ? "HIGH" : score === 1 ? "MEDIUM" : "LOW";
  if (reasons.length === 0) {
    reasons.push("Movement readings are within configured thresholds");
  }

  return {
    agent: "Safety Agent",
    risk,
    reasons,
    evaluatedAt: new Date().toISOString(),
  };
}

export function coordinateCare(healthRisk, fallRisk) {
  let priority = "ROUTINE";
  let action = "MONITOR";
  let recommendation = "Continue the current care plan and routine monitoring.";
  let reasons = ["No elevated risks were detected"];

  if (healthRisk === "HIGH" && fallRisk === "HIGH") {
    priority = "CRITICAL";
    action = "NOTIFY_FAMILY";
    recommendation = "Arrange an immediate caregiver visit.";
    reasons = ["High health risk and high fall risk were detected together"];
  } else if (healthRisk === "HIGH" || fallRisk === "HIGH") {
    priority = "URGENT";
    action = "NOTIFY_FAMILY";
    recommendation = "Contact the family and arrange a prompt check-in.";
    reasons = ["At least one agent detected a high risk"];
  } else if (healthRisk === "MEDIUM" || fallRisk === "MEDIUM") {
    priority = "WATCH";
    action = "SCHEDULE_CHECK_IN";
    recommendation =
      "Schedule a caregiver check-in and continue monitoring.";
    reasons = ["At least one agent detected an emerging risk"];
  }

  return { priority, action, recommendation, reasons };
}

export function runAssessment(
  elderId,
  input,
) {
  const healthResult = evaluateHealth(input.health);
  const safetyResult = evaluateSafety(input.safety);
  return createAssessment(elderId, input, healthResult, safetyResult);
}

export function createAssessment(
  elderId,
  input,
  healthResult,
  safetyResult,
) {
  const decision = coordinateCare(healthResult.risk, safetyResult.risk);
  const shouldNotify = decision.action === "NOTIFY_FAMILY";

  return {
    assessmentId: crypto.randomUUID(),
    elderId,
    health: input.health,
    safety: input.safety,
    healthResult,
    safetyResult,
    decision,
    notification: {
      status: shouldNotify ? "SIMULATED" : "NOT_REQUIRED",
      channel: shouldNotify ? "Family app alert" : null,
      detail: shouldNotify
        ? "Family alert created and stored on this device"
        : "No family notification was required",
    },
    createdAt: new Date().toISOString(),
  };
}

export const stableInput = {
  health: {
    heartRate: 72,
    bloodPressure: { systolic: 120, diastolic: 80 },
    medicationTaken: true,
  },
  safety: { steps: 3200, walkingSpeed: 1.1 },
};

export const criticalInput = {
  health: {
    heartRate: 105,
    bloodPressure: { systolic: 160, diastolic: 100 },
    medicationTaken: false,
  },
  safety: { steps: 100, walkingSpeed: 0.5 },
};
