import { EmptyState, PageHeader, StatusPill } from "../components/Shared";

export default function HistoryPage({ history, selectAssessment }) {
  return (
    <>
      <PageHeader eyebrow="CARE RECORDS" title="Assessment History" description="Review every coordinated multi-agent decision stored on this device." />
      {history.length === 0 ? (
        <EmptyState title="No assessments recorded" description="Complete a Care Manager decision to create the first record." />
      ) : (
        <div className="history-table">
          <div className="history-table-head"><span>Date</span><span>Health</span><span>Safety</span><span>Priority</span><span>Action</span></div>
          {history.map((item) => (
            <button key={item.assessmentId} onClick={() => selectAssessment(item)}>
              <span>{new Date(item.createdAt).toLocaleString()}</span>
              <StatusPill value={item.healthResult.risk} />
              <StatusPill value={item.safetyResult.risk} />
              <StatusPill value={item.decision.priority} />
              <span>{item.decision.action.replaceAll("_", " ")}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
