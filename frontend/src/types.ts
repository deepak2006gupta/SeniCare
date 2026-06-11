export type Risk = "LOW" | "MEDIUM" | "HIGH";
export type Priority = "ROUTINE" | "WATCH" | "URGENT" | "CRITICAL";

export interface Elder {
  id: number;
  name: string;
  age: number;
  familyEmail: string;
  emergencyContact: string;
}

export interface AgentResult {
  agent: string;
  risk: Risk;
  reasons: string[];
  evaluatedAt: string;
}

export interface Assessment {
  assessmentId: string;
  elderId: number;
  health: {
    heartRate: number;
    bloodPressure: {
      systolic: number;
      diastolic: number;
    };
    medicationTaken: boolean;
  };
  safety: {
    steps: number;
    walkingSpeed: number;
  };
  healthResult: AgentResult;
  safetyResult: AgentResult;
  decision: {
    priority: Priority;
    action: "MONITOR" | "SCHEDULE_CHECK_IN" | "NOTIFY_FAMILY";
    recommendation: string;
    reasons: string[];
  };
  notification: {
    status: "NOT_REQUIRED" | "SIMULATED" | "SENT" | "FAILED" | "COOLDOWN";
    channel: string | null;
    detail: string | null;
  };
  createdAt: string;
}
