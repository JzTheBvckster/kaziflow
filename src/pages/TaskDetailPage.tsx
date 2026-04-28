import { EmptyState, Panel, PriorityBadge, TaskStatusBadge } from '../components'
import type { Priority } from '../components'

type Task = {
  id: string
  title: string
  project: string
  owner: string
  status: string
  priority: Priority
  meta?: string
}

type TaskDetailPageProps = {
  task?: Task
}

export function TaskDetailPage({ task }: TaskDetailPageProps) {
  if (!task) {
    return (
      <EmptyState
        title="Task not found"
        message="That task ID does not match an active KaziFlow task."
      />
    )
  }

  return (
    <div className="page-stack">
      <section className="page-hero detail-hero">
        <div>
          <p className="eyebrow">Task detail</p>
          <h1>{task.title}</h1>
          <p>{task.project} is owned by {task.owner}.</p>
        </div>
        <div className="badge-row">
          <PriorityBadge priority={task.priority} />
          <TaskStatusBadge status={task.meta ?? task.status} tone="warning" />
        </div>
      </section>

      <section className="detail-grid">
        <Panel eyebrow="Owner" title={task.owner}>
          <p className="detail-copy">Responsible for next action, updates, and handoff notes.</p>
        </Panel>
        <Panel eyebrow="Status" title={task.status}>
          <p className="detail-copy">Current task state for daily planning and escalation.</p>
        </Panel>
      </section>

      <Panel eyebrow="Checklist" title="Action plan">
        <div className="checklist">
          <label><input type="checkbox" defaultChecked /> Confirm scope</label>
          <label><input type="checkbox" /> Update stakeholders</label>
          <label><input type="checkbox" /> Move to review</label>
        </div>
      </Panel>
    </div>
  )
}
