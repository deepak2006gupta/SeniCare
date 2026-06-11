export function StatusPill({ value }) {
  const tone = value.toLowerCase().replaceAll("_", "-");
  return (
    <span className={`status-pill ${tone}`}>
      {value.replaceAll("_", " ")}
    </span>
  );
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

export function EmptyState({ title, description }) {
  return (
    <div className="empty-panel">
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

export function AgentResultCard({ title, result }) {
  if (!result) {
    return (
      <EmptyState
        title={`${title} has not run yet`}
        description="Enter readings and run this agent to create an explainable result."
      />
    );
  }

  return (
    <article className="result-card">
      <div className="result-card-header">
        <div>
          <p className="eyebrow">LATEST OUTPUT</p>
          <h2>{title}</h2>
        </div>
        <StatusPill value={result.risk} />
      </div>
      <ul className="reason-list">
        {result.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
      <small>Evaluated {new Date(result.evaluatedAt).toLocaleString()}</small>
    </article>
  );
}
