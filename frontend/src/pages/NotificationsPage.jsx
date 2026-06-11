import { EmptyState, PageHeader, StatusPill } from "../components/Shared";

export default function NotificationsPage({ history, elder }) {
  const alerts = history.filter(
    (item) => item.notification.status !== "NOT_REQUIRED",
  );
  return (
    <>
      <PageHeader
        eyebrow="CARE COMMUNICATION"
        title="Family Notifications"
        description={`Simulated alerts for ${elder.familyEmail}. Notifications are stored locally for this frontend MVP.`}
      />
      {alerts.length === 0 ? (
        <EmptyState title="No family alerts" description="Urgent and critical Care Manager decisions will appear here." />
      ) : (
        <div className="notification-list">
          {alerts.map((item) => (
            <article className="notification-card" key={item.assessmentId}>
              <div className="notification-top">
                <div><p className="eyebrow">FAMILY ALERT</p><h2>{elder.name}</h2></div>
                <StatusPill value={item.notification.status} />
              </div>
              <p><strong>Health risk:</strong> {item.healthResult.risk}</p>
              <p><strong>Fall risk:</strong> {item.safetyResult.risk}</p>
              <div className="message-box">{item.decision.recommendation}</div>
              <small>{new Date(item.createdAt).toLocaleString()} · {item.notification.channel}</small>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
