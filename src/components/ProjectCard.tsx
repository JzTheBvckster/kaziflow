import { PriorityBadge } from './PriorityBadge'
import { TaskStatusBadge } from './TaskStatusBadge'
import type { Priority } from './types'

type ProjectCardProps = {
  title: string
  owner: string
  dueDate: string
  progress: number
  status: string
  priority: Priority
}

export function ProjectCard({
  title,
  owner,
  dueDate,
  progress,
  status,
  priority,
}: ProjectCardProps) {
  return (
    <article className="project-card">
      <div className="project-card-header">
        <div>
          <h3>{title}</h3>
          <p>{owner}</p>
        </div>
        <PriorityBadge priority={priority} />
      </div>
      <div className="progress-track" aria-label={`${progress}% complete`}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="project-card-footer">
        <TaskStatusBadge status={status} tone="success" />
        <small>{dueDate}</small>
      </div>
    </article>
  )
}
