import { PriorityBadge } from './PriorityBadge'
import { statusTone } from './statusTone'
import { TaskStatusBadge } from './TaskStatusBadge'
import type { Priority } from './types'

type TaskCardProps = {
  title: string
  project: string
  owner: string
  status: string
  priority?: Priority
  meta?: string
}

export function TaskCard({
  title,
  project,
  owner,
  status,
  priority = 'Medium',
  meta,
}: TaskCardProps) {
  return (
    <div className="task-card">
      <div>
        <h3>{title}</h3>
        <p>{project}</p>
      </div>
      <div className="task-card-meta">
        <span>{owner}</span>
        <div className="badge-row">
          <TaskStatusBadge status={meta ?? status} tone={statusTone(status)} />
          <PriorityBadge priority={priority} />
        </div>
      </div>
    </div>
  )
}
