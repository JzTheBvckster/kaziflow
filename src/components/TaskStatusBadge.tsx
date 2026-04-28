import type { StatusTone } from './types'

type TaskStatusBadgeProps = {
  status: string
  tone?: StatusTone
}

export function TaskStatusBadge({
  status,
  tone = 'default',
}: TaskStatusBadgeProps) {
  return <span className={`status-badge ${tone}`}>{status}</span>
}
