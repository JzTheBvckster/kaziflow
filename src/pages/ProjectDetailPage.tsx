import type { FormEvent } from 'react'
import {
  EmptyState,
  Panel,
  PriorityBadge,
  TaskCard,
  TaskForm,
  TaskStatusBadge,
} from '../components'
import type { Member, Priority } from '../components'

type Project = {
  id: string
  title: string
  owner: string
  dueDate: string
  progress: number
  status: string
  priority: Priority
}

type Task = {
  id: string
  title: string
  project: string
  owner: string
  status: string
  priority: Priority
  meta?: string
}

type ProjectDetailPageProps = {
  project?: Project
  tasks: Task[]
  members: Member[]
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function ProjectDetailPage({
  project,
  tasks,
  members,
  onSubmit,
}: ProjectDetailPageProps) {
  if (!project) {
    return (
      <EmptyState
        title="Project not found"
        message="That project ID does not match an active KaziFlow project."
      />
    )
  }

  const projectTasks = tasks.filter((task) => task.project === project.title)
  const projectOptions = [{ label: project.title, value: project.id }]
  const memberOptions = members.map((member) => ({
    label: member.name,
    value: member.name.toLowerCase(),
  }))

  return (
    <div className="page-stack">
      <section className="page-hero detail-hero">
        <div>
          <p className="eyebrow">Project detail</p>
          <h1>{project.title}</h1>
          <p>{project.owner}. {project.dueDate}.</p>
        </div>
        <div className="badge-row">
          <PriorityBadge priority={project.priority} />
          <TaskStatusBadge status={project.status} tone="success" />
        </div>
      </section>

      <Panel eyebrow="Progress" title={`${project.progress}% complete`}>
        <div className="progress-track large" aria-label={`${project.progress}% complete`}>
          <span style={{ width: `${project.progress}%` }} />
        </div>
      </Panel>

      <Panel eyebrow="Tasks" title="Project task list">
        {projectTasks.length > 0 ? (
          <div className="task-list">
            {projectTasks.map((task) => (
              <TaskCard
                title={task.title}
                project={task.project}
                owner={task.owner}
                status={task.status}
                priority={task.priority}
                meta={task.meta}
                key={task.id}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No tasks yet"
            message="Add the first task to make this project actionable."
          />
        )}
      </Panel>

      <Panel eyebrow="Create" title="Task form">
        <TaskForm projects={projectOptions} members={memberOptions} onSubmit={onSubmit} />
      </Panel>
    </div>
  )
}
