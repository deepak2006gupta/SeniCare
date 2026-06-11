import { useMemo, useState } from "react";
import { criticalInput, runAssessment, stableInput } from "./careEngine";
import {
  defaultElder,
  loadAssessments,
  loadElder,
  resetStoredData,
  saveAssessments,
  saveElder,
} from "./storage";

const initialTimeline = [
  { label: "Health monitoring", detail: "Waiting for new readings" },
  { label: "Safety monitoring", detail: "Movement baseline active" },
  { label: "AI Care Manager", detail: "No action required" },
];

function StatusPill({ value }) {
  const tone = value.toLowerCase().replaceAll("_", "-");
  return <span className={`status-pill ${tone}`}>{value.replaceAll("_", " ")}</span>;
}

function MetricCard({
  label,
  value,
  detail,
  alert,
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
  const [elder, setElder] = useState(loadElder);
  const [profileDraft, setProfileDraft] = useState(elder);
  const [history, setHistory] = useState(loadAssessments);
  const [assessment, setAssessment] = useState(
    () => loadAssessments()[0] ?? null,
  );
  const [input, setInput] = useState(
    assessment
      ? { health: assessment.health, safety: assessment.safety }
      : stableInput,
  );
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState("System ready");
  const [notice, setNotice] = useState(null);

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

  function recordAssessment(values) {
    const result = runAssessment(elder.id, values);
    const nextHistory = [
      result,
      ...history.filter((item) => item.assessmentId !== result.assessmentId),
    ];
    setInput(values);
    setAssessment(result);
    setHistory(nextHistory);
    saveAssessments(nextHistory);
    setStage(`${result.decision.priority} care decision completed`);
    setNotice("Assessment saved on this device.");
    return result;
  }

  function handleAssessment(event) {
    event.preventDefault();
    setNotice(null);
    recordAssessment(input);
  }

  async function handleDemo() {
    setRunning(true);
    setNotice(null);
    const stages = [
      "Medication missed",
      "Blood pressure rising",
      "Walking speed decreasing",
      "Agents evaluating signals",
      "AI Care Manager deciding",
    ];
    for (const nextStage of stages) {
      setStage(nextStage);
      await new Promise((resolve) => window.setTimeout(resolve, 420));
    }
    recordAssessment(criticalInput);
    setRunning(false);
  }

  function handleStableScenario() {
    recordAssessment(stableInput);
  }

  function handleProfileSave(event) {
    event.preventDefault();
    const cleanProfile = {
      ...profileDraft,
      name: profileDraft.name.trim(),
      familyEmail: profileDraft.familyEmail.trim(),
      emergencyContact: profileDraft.emergencyContact.trim(),
    };
    setElder(cleanProfile);
    setProfileDraft(cleanProfile);
    saveElder(cleanProfile);
    setNotice("Elder profile saved.");
  }

  function handleReset() {
    if (!window.confirm("Clear the profile and all assessment history?")) return;
    resetStoredData();
    setElder(defaultElder);
    setProfileDraft(defaultElder);
    setHistory([]);
    setAssessment(null);
    setInput(stableInput);
    setStage("System ready");
    setNotice("Local app data cleared.");
  }

  function selectAssessment(item) {
    setAssessment(item);
    setInput({ health: item.health, safety: item.safety });
    setStage(`Viewing ${item.decision.priority.toLowerCase()} assessment`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const priority = assessment?.decision.priority ?? "ROUTINE";
  const isCritical = priority === "CRITICAL";
  const health = assessment?.health ?? input.health;
  const safety = assessment?.safety ?? input.safety;
  const initials = elder.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#overview">
          <span className="brand-mark">EC</span>
          <span>
            <strong>ElderCare AI</strong>
            <small>Frontend care prototype</small>
          </span>
        </a>
        <nav className="top-actions" aria-label="App controls">
          <div className="system-state">
            <span className="live-dot" />
            Saved locally
          </div>
          <button className="text-button" onClick={handleReset}>
            Reset data
          </button>
        </nav>
      </header>

      <main>
        <section className="hero" id="overview">
          <div>
            <p className="eyebrow">CARE OVERVIEW</p>
            <h1>Good care starts before an emergency.</h1>
            <p className="hero-copy">
              Enter live readings or run the critical scenario. Every decision
              and alert is generated in the browser and saved on this device.
            </p>
          </div>
          <div className="demo-actions">
            <button
              className="secondary-button"
              onClick={handleStableScenario}
              disabled={running}
            >
              Run stable scenario
            </button>
            <button className="demo-button" onClick={handleDemo} disabled={running}>
              <span>{running ? "Running care scenario" : "Run critical scenario"}</span>
              <small>{running ? stage : "One-click judge demo"}</small>
            </button>
          </div>
        </section>

        {notice && (
          <div className="notice-banner" role="status">
            {notice}
            <button onClick={() => setNotice(null)} aria-label="Dismiss message">
              Close
            </button>
          </div>
        )}

        <section className={`priority-banner ${isCritical ? "critical" : ""}`}>
          <div>
            <p>Current care priority</p>
            <h2>{priority}</h2>
          </div>
          <div className="priority-message">
            <strong>
              {assessment?.decision.recommendation ??
                "Complete an assessment to generate a care recommendation."}
            </strong>
            <span>{stage}</span>
          </div>
          <StatusPill value={priority} />
        </section>

        <section className="content-grid">
          <div className="primary-column">
            <article className="profile-card">
              <div className="avatar">{initials || "EC"}</div>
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
                value={`${health.heartRate} BPM`}
                detail={health.heartRate > 100 ? "Above threshold" : "Normal range"}
                alert={health.heartRate > 100}
              />
              <MetricCard
                label="Blood pressure"
                value={`${health.bloodPressure.systolic}/${health.bloodPressure.diastolic}`}
                detail={
                  health.bloodPressure.systolic > 150
                    ? "High-risk reading"
                    : "Within monitored range"
                }
                alert={health.bloodPressure.systolic > 150}
              />
              <MetricCard
                label="Medication"
                value={health.medicationTaken ? "Taken" : "Missed"}
                detail={health.medicationTaken ? "On schedule" : "Follow-up needed"}
                alert={!health.medicationTaken}
              />
              <MetricCard
                label="Walking speed"
                value={`${safety.walkingSpeed} m/s`}
                detail={
                  safety.walkingSpeed < 0.7
                    ? "Elevated fall risk"
                    : "Stable movement"
                }
                alert={safety.walkingSpeed < 0.7}
              />
            </div>

            <form className="assessment-form" onSubmit={handleAssessment}>
              <div className="section-heading">
                <div>
                  <p className="eyebrow">NEW ASSESSMENT</p>
                  <h2>Enter current readings</h2>
                </div>
                <span>All fields required</span>
              </div>
              <div className="form-grid">
                <label>
                  Heart rate
                  <span className="input-with-unit">
                    <input
                      type="number"
                      min="30"
                      max="240"
                      required
                      value={input.health.heartRate}
                      onChange={(event) =>
                        setInput((current) => ({
                          ...current,
                          health: {
                            ...current.health,
                            heartRate: Number(event.target.value),
                          },
                        }))
                      }
                    />
                    <small>BPM</small>
                  </span>
                </label>
                <label>
                  Systolic BP
                  <input
                    type="number"
                    min="60"
                    max="260"
                    required
                    value={input.health.bloodPressure.systolic}
                    onChange={(event) =>
                      setInput((current) => ({
                        ...current,
                        health: {
                          ...current.health,
                          bloodPressure: {
                            ...current.health.bloodPressure,
                            systolic: Number(event.target.value),
                          },
                        },
                      }))
                    }
                  />
                </label>
                <label>
                  Diastolic BP
                  <input
                    type="number"
                    min="30"
                    max="160"
                    required
                    value={input.health.bloodPressure.diastolic}
                    onChange={(event) =>
                      setInput((current) => ({
                        ...current,
                        health: {
                          ...current.health,
                          bloodPressure: {
                            ...current.health.bloodPressure,
                            diastolic: Number(event.target.value),
                          },
                        },
                      }))
                    }
                  />
                </label>
                <label>
                  Walking speed
                  <span className="input-with-unit">
                    <input
                      type="number"
                      min="0"
                      max="4"
                      step="0.1"
                      required
                      value={input.safety.walkingSpeed}
                      onChange={(event) =>
                        setInput((current) => ({
                          ...current,
                          safety: {
                            ...current.safety,
                            walkingSpeed: Number(event.target.value),
                          },
                        }))
                      }
                    />
                    <small>m/s</small>
                  </span>
                </label>
                <label>
                  Daily steps
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    required
                    value={input.safety.steps}
                    onChange={(event) =>
                      setInput((current) => ({
                        ...current,
                        safety: {
                          ...current.safety,
                          steps: Number(event.target.value),
                        },
                      }))
                    }
                  />
                </label>
                <label className="toggle-label">
                  Medication status
                  <span className="toggle-row">
                    <input
                      type="checkbox"
                      checked={input.health.medicationTaken}
                      onChange={(event) =>
                        setInput((current) => ({
                          ...current,
                          health: {
                            ...current.health,
                            medicationTaken: event.target.checked,
                          },
                        }))
                      }
                    />
                    {input.health.medicationTaken ? "Taken" : "Missed"}
                  </span>
                </label>
              </div>
              <button className="submit-button" type="submit">
                Analyze readings
              </button>
            </form>

            <article className="agent-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">EXPLAINABLE AI</p>
                  <h2>Agent activity</h2>
                </div>
                <span className="timestamp">
                  {assessment
                    ? new Date(assessment.createdAt).toLocaleTimeString()
                    : "Ready"}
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

            <form className="profile-form" onSubmit={handleProfileSave}>
              <div className="section-heading">
                <div>
                  <p className="eyebrow">CARE DETAILS</p>
                  <h2>Edit profile</h2>
                </div>
              </div>
              <label>
                Full name
                <input
                  required
                  value={profileDraft.name}
                  onChange={(event) =>
                    setProfileDraft((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </label>
              <label>
                Age
                <input
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={profileDraft.age}
                  onChange={(event) =>
                    setProfileDraft((current) => ({
                      ...current,
                      age: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label>
                Family email
                <input
                  type="email"
                  required
                  value={profileDraft.familyEmail}
                  onChange={(event) =>
                    setProfileDraft((current) => ({
                      ...current,
                      familyEmail: event.target.value,
                    }))
                  }
                />
              </label>
              <label>
                Emergency contact
                <input
                  required
                  value={profileDraft.emergencyContact}
                  onChange={(event) =>
                    setProfileDraft((current) => ({
                      ...current,
                      emergencyContact: event.target.value,
                    }))
                  }
                />
              </label>
              <button className="secondary-button full-width" type="submit">
                Save profile
              </button>
            </form>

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
                  {history.slice(0, 8).map((item) => (
                    <li key={item.assessmentId}>
                      <button onClick={() => selectAssessment(item)}>
                        <span
                          className={`history-dot ${item.decision.priority.toLowerCase()}`}
                        />
                        <span>
                          <strong>{item.decision.priority}</strong>
                          <small>
                            {new Date(item.createdAt).toLocaleString()}
                          </small>
                        </span>
                      </button>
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
