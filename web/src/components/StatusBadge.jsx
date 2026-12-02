import { STATUS } from '../status'

export default function StatusBadge({ status, className = '' }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[status].badge} ${className}`}>
      {STATUS[status].label}
    </span>
  )
}
