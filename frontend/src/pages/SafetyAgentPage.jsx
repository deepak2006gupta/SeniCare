import { useState } from "react";
import { stableInput } from "../careEngine";
import { AgentResultCard, PageHeader } from "../components/Shared";

export default function SafetyAgentPage({ workspace, runSafety }) {
  const [safety, setSafety] = useState(
    workspace.safetyInput ?? stableInput.safety,
  );

  function submit(event) {
    event.preventDefault();
    runSafety(safety);
  }

  return (
    <>
      <PageHeader
        eyebrow="AGENT 02"
        title="Safety & Emergency Agent"
        description="Analyze walking speed and daily activity to identify explainable fall-risk signals before an emergency."
      />
      <div className="agent-workspace">
        <form className="assessment-form" onSubmit={submit}>
          <div className="section-heading">
            <div><p className="eyebrow">SAFETY INPUT</p><h2>Movement readings</h2></div>
          </div>
          <div className="form-grid two-column">
            <label>Walking speed (m/s)<input type="number" min="0" max="4" step="0.1" required value={safety.walkingSpeed} onChange={(e) => setSafety({ ...safety, walkingSpeed: Number(e.target.value) })} /></label>
            <label>Daily steps<input type="number" min="0" max="100000" required value={safety.steps} onChange={(e) => setSafety({ ...safety, steps: Number(e.target.value) })} /></label>
          </div>
          <button className="submit-button" type="submit">Run Safety Agent</button>
        </form>
        <AgentResultCard title="Safety Agent" result={workspace.safetyResult} />
      </div>
    </>
  );
}
