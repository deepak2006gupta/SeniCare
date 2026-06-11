import { EmptyState, PageHeader, StatusPill } from "../components/Shared";

export default function CareManagerPage({ workspace, latest, coordinate }) {
  const ready = workspace.healthResult && workspace.safetyResult;

  return (
    <>
      <PageHeader
        eyebrow="SUPERVISOR AGENT"
        title="AI Care Manager"
        description="Review independent agent outputs, combine their evidence, and create the final care decision."
        action={<button className="demo-button compact" disabled={!ready} onClick={coordinate}><span>Coordinate care</span><small>{ready ? "Create final decision" : "Run both agents first"}</small></button>}
      />
      <div className="signal-grid">
        <article className="signal-card">
          <p className="eyebrow">HEALTH SIGNAL</p>
          <h2>Health Agent</h2>
          <StatusPill value={workspace.healthResult?.risk ?? "PENDING"} />
          <p>{workspace.healthResult?.reasons.join("; ") ?? "Waiting for health readings."}</p>
        </article>
        <article className="signal-card">
          <p className="eyebrow">SAFETY SIGNAL</p>
          <h2>Safety Agent</h2>
          <StatusPill value={workspace.safetyResult?.risk ?? "PENDING"} />
          <p>{workspace.safetyResult?.reasons.join("; ") ?? "Waiting for movement readings."}</p>
        </article>
      </div>
      {latest ? (
        <article className={`decision-card ${latest.decision.priority.toLowerCase()}`}>
          <div>
            <p className="eyebrow">CARE MANAGER DECISION</p>
            <h2>{latest.decision.recommendation}</h2>
            <p>{latest.decision.reasons.join("; ")}</p>
          </div>
          <StatusPill value={latest.decision.priority} />
        </article>
      ) : (
        <EmptyState title="No coordinated decision yet" description="Run both specialist agents, then ask the Care Manager to combine their signals." />
      )}
    </>
  );
}
