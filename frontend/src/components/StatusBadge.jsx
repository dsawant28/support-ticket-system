const CLASS_MAP = {
  Open: 'badge badge-status-open',
  'In Progress': 'badge badge-status-progress',
  Resolved: 'badge badge-status-resolved',
  Closed: 'badge badge-status-closed',
}

export default function StatusBadge({ status }) {
  return <span className={CLASS_MAP[status] || 'badge'}>{status}</span>
}