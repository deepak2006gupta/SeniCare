import { useEffect, useMemo, useState } from "react";
import {
  assessmentSocket,
  getAssessments,
  getElder,
  runDemo,
} from "./api";
import type { Assessment, Elder, Priority, Risk } from "./types";

const fallbackElder: Elder = {
  id: 1,
  name: "Deepak Gupta",
  age: 75,
  familyEmail: "family@example.com",
  emergencyContact: "+91 90000 00000",
};

const initialTimeline = [
  { label: "Health monitoring", detail: "Waiting for new readings" },
  { label: "Safety monitoring", detail: "Movement baseline active" },
  { label: "AI Care Manager", detail: "No action required" },
];

function StatusPill({ value }: { value: Risk | Priority | string }) {
  const tone = value.toLowerCase().replace("_", "-");
  return <span className={`status-pill ${tone}`}>{value}</span>;
}

function MetricCard({
  label,
  value,
  detail,
  alert,
}: {
  label: string;
  value: string;
  detail: string;
  alert?: boolean;
}) {
  return (
    <article className={`metric-card ${alert ? "metric-alert" : ""}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </article>
  );
}

function App() {
  const [elder, setElder] = useState(fallbackElder);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [history, setHistory] = useState<Assessment[]>([]);
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState("System ready");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getElder(), getAssessments()])
      .then(([profile, assessments]) => {
        setElder(profile);
        setHistory(assessments);
        setAssessment(assessments[0] ?? null);
      })
      .catch(() => {
        setError("Backend is offline. Start FastAPI to run the live demo.");
      });

    const socket = assessmentSocket();
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data) as {
        type: string;
        data: Assessment;
      };
      if (message.type === "assessment.completed") {
        setAssessment(message.data);
        setHistory((current) => [
          message.data,
          ...current.filter(
            (item) => item.assessmentId !== message.data.assessmentId,
          ),
        ]);
      }
    };
    socket.onerror = () => socket.close();
    return () => socket.close();
  }, []);

  const timeline = useMemo(() => {
    if (!assessment) return initialTimeline;
    return [
      {
        label: "Health Agent",
        detail: `${assessment.healthResult.risk}: ${assessment.healthResult.reasons.join("; ")}`,
      },
      {
        label: "Safety Agent",
        detail: `${assessment.safetyResult.risk}: ${assessment.safetyResult.reasons.join("; ")}`,
      },
      {
        label: "AI Care Manager",
        detail: `${assessment.decision.priority}: ${assessment.decision.recommendation}`,
      },
      {
        label: "Family notification",
        detail: assessment.notification.detail ?? assessment.notification.status,
      },
    ];
  }, [assessment]);

  async function handleDemo() {
    setRunning(true);
    setError(null);
    const stages = [
      "Medication missed",
      "Blood pressure rising",
      "Walking speed decreasing",
      "Agents evaluating signals",
      "AI Care Manager deciding",
    ];
    for (const nextStage of stages) {
      setStage(nextStage);
      await new Promise((resolve) => window.setTimeout(resolve, 450));
    }
    try {
      const result = await runDemo();
      setAssessment(result);
      setHistory((current) => [
        result,
        ...current.filter((item) => item.assessmentId !== result.assessmentId),
      ]);
      setStage("Critical care decision completed");
    } catch {
      setError("The demo could not reach the backend.");
      setStage("Demo interrupted");
    } finally {
      setRunning(false);
    }
  }

  const priority = assessment?.decision.priority ?? "ROUTINE";
  const isCritical = priority === "CRITICAL";
  const health = assessment?.health;
  const safety = assessment?.safety;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#overview">
          <span className="brand-mark">EC</span>
          <span>
            <strong>ElderCare AI</strong>
            <small>Predictive care intelligence</small>
          </span>
        </a>
        <div className="system-state">
          <span className="live-dot" />
          Monitoring active
        </div>
      </header>

      <main>
        <section className="hero" id="overview">
          <div>
            <p className="eyebrow">CARE OVERVIEW</p>
            <h1>Good care starts before an emergency.</h1>
            <p className="hero-copy">
              Explainable agents monitor health and movement together, so
              families get the right signal at the right moment.
            </p>
          </div>
          <button className="demo-button" onClick={handleDemo} disabled={running}>
            <span>{running ? "Running care scenario" : "Run critical scenario"}</span>
            <small>{running ? stage : "One-click judge demo"}</small>
          </button>
        </section>

        {error && <div className="error-banner">{error}</div>}

        <section className={`priority-banner ${isCritical ? "critical" : ""}`}>
          <div>
            <p>Current care priority</p>
            <h2>{priority}</h2>
          </div>
          <div className="priority-message">
            <strong>
              {assessment?.decision.recommendation ??
                "All monitored signals are currently stable."}
            </strong>
            <span>{stage}</span>
          </div>
          <StatusPill value={priority} />
        </section>

        <section className="content-grid">
          <div className="primary-column">
            <article className="profile-card">
              <div className="avatar">DG</div>
              <div>
                <p className="eyebrow">ELDER PROFILE</p>
                <h2>{elder.name}</h2>
                <span>Age {elder.age} · Home care plan</span>
              </div>
              <div className="contact">
                <small>Emergency contact</small>
                <strong>{elder.emergencyContact}</strong>
              </div>
            </article>

            <div className="metrics-grid">
              <MetricCard
                label="Heart rate"
                value={`${health?.heartRate ?? 72} BPM`}
                detail={health && health.heartRate > 100 ? "Above threshold" : "Normal range"}
                alert={Boolean(health && health.heartRate > 100)}
              />
              <MetricCard
                label="Blood pressure"
                value={
                  health
                    ? `${health.bloodPressure.systolic}/${health.bloodPressure.diastolic}`
                    : "120/80"
                }
                detail={
                  health && health.bloodPressure.systolic > 150
                    ? "High-risk reading"
                    : "Normal range"
                }
                alert={Boolean(
                  health && health.bloodPressure.systolic > 150,
                )}
              />
              <MetricCard
                label="Medication"
                value={health?.medicationTaken === false ? "Missed" : "Taken"}
                detail={
                  health?.medicationTaken === false
                    ? "Follow-up needed"
                    : "On schedule"
                }
                alert={health?.medicationTaken === false}
              />
              <MetricCard
                label="Walking speed"
                value={`${safety?.walkingSpeed ?? 1.1} m/s`}
                detail={
                  safety && safety.walkingSpeed < 0.7
                    ? "Elevated fall risk"
                    : "Stable movement"
                }
                alert={Boolean(safety && safety.walkingSpeed < 0.7)}
              />
            </div>

            <article className="agent-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">EXPLAINABLE AI</p>
                  <h2>Agent activity</h2>
                </div>
                <span className="timestamp">
                  {assessment
                    ? new Date(assessment.createdAt).toLocaleTimeString()
                    : "Live"}
                </span>
              </div>
              <ol className="timeline">
                {timeline.map((item, index) => (
                  <li key={item.label}>
                    <span className="timeline-index">{index + 1}</span>
                    <div>
                      <strong>{item.label}</strong>
                      <p>{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </article>
          </div>

          <aside>
            <article className="risk-card">
              <p className="eyebrow">LIVE RISK SIGNALS</p>
              <div className="risk-row">
                <span>Health risk</span>
                <StatusPill value={assessment?.healthResult.risk ?? "LOW"} />
              </div>
              <div className="risk-row">
                <span>Fall risk</span>
                <StatusPill value={assessment?.safetyResult.risk ?? "LOW"} />
              </div>
              <div className="risk-row">
                <span>Family alert</span>
                <StatusPill
                  value={assessment?.notification.status ?? "NOT_REQUIRED"}
                />
              </div>
            </article>

            <article className="history-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">RECENT EVENTS</p>
                  <h2>Care history</h2>
                </div>
                <span>{history.length}</span>
              </div>
              {history.length === 0 ? (
                <p className="empty-state">No assessments recorded yet.</p>
              ) : (
                <ul className="history-list">
                  {history.slice(0, 4).map((item) => (
                    <li key={item.assessmentId}>
                      <span
                        className={`history-dot ${item.decision.priority.toLowerCase()}`}
                      />
                      <div>
                        <strong>{item.decision.priority}</strong>
                        <small>
                          {new Date(item.createdAt).toLocaleString()}
                        </small>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="disclaimer">
              <strong>Decision support, not diagnosis</strong>
              <p>
                This prototype supports care teams and does not replace
                professional medical judgment.
              </p>
            </article>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default App;
