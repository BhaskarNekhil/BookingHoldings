const labels = {
  PENDING: "Pending", APPROVED: "Accepted", REJECTED: "Rejected",
  CANCELLED: "Cancelled", FINALIZED: "Finalized",
};

export function StatusBadge({ status }) {
  return <span className={`badge status-${String(status).toLowerCase()}`}>{labels[status] || status}</span>;
}
