const CLASS_MAP = {
  Low: 'badge badge-priority-low',
  Medium: 'badge badge-priority-medium',
  High: 'badge badge-priority-high',
}

export default function PriorityBadge({ priority }) {
  return <span className={CLASS_MAP[priority] || 'badge'}>{priority}</span>
}