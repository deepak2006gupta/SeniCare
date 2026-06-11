import { criticalInput, stableInput } from "../careEngine";
import { EmptyState, PageHeader, StatusPill } from "../components/Shared";

function Metric({ label, value, warning }) {
  return (
    <article className={`metric-card ${warning ? "metric-alert" : ""}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{warning ? "Needs attention" : "Within monitored range"}</span>
    </article>
  );
}

export default function DashboardPage({
  elder,
  latest,
  running,
  runScenario,
  navigate,
}) {
  const health = latest?.health ?? stableInput.health;
  const safety = latest?.safety ?? stableInput.safety;

  return (
    <>
      <PageHeader
        eyebrow="CARE OVERVIEW"
        title={`Welcome back, ${elder.name.split(" ")[0]}.`}
        description="See the latest signals from every care agent and launch the complete multi-agent scenario."
        action={
          <button
            className="demo-button"
            disabled={running}
            onClick={() => runScenario(criticalInput)}
          >
            <span>{running ? "Agents are collaborating" : "Run critical scenario"}</span>
            <small>Health → Safety → Care Manager</small>
          </button>
        }
      />

      <section className={`priority-banner ${latest?.decision.priority === "CRITICAL" ? "critical" : ""}`}>
        <div>
          <p>Current priority</p>
          <h2>{latest?.decision.priority ?? "ROUTINE"}</h2>
        </div>
        <div className="priority-message">
          <strong>
            {latest?.decision.recommendation ??
              "No completed care assessment is available yet."}
          </strong>
          <span>AI Care Manager decision</span>
        </div>
        <StatusPill value={latest?.decision.priority ?? "ROUTINE"} />
      </section>

      <div className="metrics-grid page-section">
        <Metric label="Heart rate" value={`${health.heartRate} BPM`} warning={health.heartRate > 100} />
        <Metric
          label="Blood pressure"
          value={`${health.bloodPressure.systolic}/${health.bloodPressure.diastolic}`}
          warning={health.bloodPressure.systolic > 150}
        />
        <Metric label="Medication" value={health.medicationTaken ? "Taken" : "Missed"} warning={!health.medicationTaken} />
        <Metric label="Walking speed" value={`${safety.walkingSpeed} m/s`} warning={safety.walkingSpeed < 0.7} />
      </div>

      <section className="agent-grid page-section">
        {[
          ["Health Agent", "Monitors vitals and medication adherence.", latest?.healthResult?.risk ?? "LOW", "health"],
          ["Safety Agent", "Evaluates movement and fall risk.", latest?.safetyResult?.risk ?? "LOW", "safety"],
          ["AI Care Manager", "Combines agent signals into one care decision.", latest?.decision.priority ?? "ROUTINE", "manager"],
          ["Notification Agent", "Keeps family members informed.", latest?.notification.status ?? "NOT_REQUIRED", "notifications"],
        ].map(([name, description, status, route]) => (
          <button className="agent-card" key={name} onClick={() => navigate(route)}>
            <span className="agent-icon">{name.charAt(0)}</span>
            <div>
              <h2>{name}</h2>
              <p>{description}</p>
            </div>
            <StatusPill value={status} />
          </button>
        ))}
      </section>

      {!latest && (
        <EmptyState
          title="Your care workspace is ready"
          description="Run a scenario or visit an agent page to begin collecting signals."
        />
      )}
    </>
  );
}
