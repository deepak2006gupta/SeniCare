import { useState } from "react";
import { stableInput } from "../careEngine";
import { AgentResultCard, PageHeader } from "../components/Shared";

export default function HealthAgentPage({ workspace, runHealth }) {
  const [health, setHealth] = useState(
    workspace.healthInput ?? stableInput.health,
  );

  function submit(event) {
    event.preventDefault();
    runHealth(health);
  }

  return (
    <>
      <PageHeader
        eyebrow="AGENT 01"
        title="Health & Wellness Agent"
        description="Monitor vital signs and medication adherence. This agent produces an independent, explainable health-risk signal."
      />
      <div className="agent-workspace">
        <form className="assessment-form" onSubmit={submit}>
          <div className="section-heading">
            <div><p className="eyebrow">HEALTH INPUT</p><h2>Current readings</h2></div>
          </div>
          <div className="form-grid two-column">
            <label>Heart rate<input type="number" min="30" max="240" required value={health.heartRate} onChange={(e) => setHealth({ ...health, heartRate: Number(e.target.value) })} /></label>
            <label>Systolic BP<input type="number" min="60" max="260" required value={health.bloodPressure.systolic} onChange={(e) => setHealth({ ...health, bloodPressure: { ...health.bloodPressure, systolic: Number(e.target.value) } })} /></label>
            <label>Diastolic BP<input type="number" min="30" max="160" required value={health.bloodPressure.diastolic} onChange={(e) => setHealth({ ...health, bloodPressure: { ...health.bloodPressure, diastolic: Number(e.target.value) } })} /></label>
            <label>Medication status<span className="toggle-row"><input type="checkbox" checked={health.medicationTaken} onChange={(e) => setHealth({ ...health, medicationTaken: e.target.checked })} />{health.medicationTaken ? "Taken" : "Missed"}</span></label>
          </div>
          <button className="submit-button" type="submit">Run Health Agent</button>
        </form>
        <AgentResultCard title="Health Agent" result={workspace.healthResult} />
      </div>
    </>
  );
}
