import {
  DashboardCard,
  MemberList,
  Panel,
  ProjectCard,
  TaskCard,
} from '../components'
import type { Member, Priority, Tone } from '../components'

type Summary = {
  label: string
  value: string
  detail: string
  tone: Tone
}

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

type DashboardPageProps = {
  summaries: Summary[]
  projects: Project[]
  recentTasks: Task[]
  overdueTasks: Task[]
  teamMembers: Member[]
}

export function DashboardPage({
  summaries,
  projects,
  recentTasks,
  overdueTasks,
  teamMembers,
}: DashboardPageProps) {
  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Mission control</p>
          <h1>Welcome back, Admin</h1>
          <p className="welcome-copy">
            Here is the latest pulse across your projects, tasks, and team
            activity.
          </p>
        </div>
      </header>

      <section className="summary-grid" aria-label="Project summary">
        {summaries.map((summary) => (
          <DashboardCard
            label={summary.label}
            value={summary.value}
            detail={summary.detail}
            tone={summary.tone}
            key={summary.label}
          />
        ))}
      </section>

      <section className="dashboard-section" aria-labelledby="dashboard-projects">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Projects</p>
            <h2 id="dashboard-projects">Featured projects</h2>
          </div>
          <span>{projects.length} active</span>
        </div>

        <div className="project-grid compact">
          {projects.map((project) => (
            <ProjectCard
              title={project.title}
              owner={project.owner}
              dueDate={project.dueDate}
              progress={project.progress}
              status={project.status}
              priority={project.priority}
              key={project.id}
            />
          ))}
        </div>
      </section>

      <section className="dashboard-grid">
        <Panel
          eyebrow="Tasks"
          title="Recent tasks"
          className="tasks-panel"
          action={<button type="button">View all</button>}
        >
          <div className="task-list">
            {recentTasks.map((task) => (
              <TaskCard
                title={task.title}
                project={task.project}
                owner={task.owner}
                status={task.status}
                priority={task.priority}
                key={task.id}
              />
            ))}
          </div>
        </Panel>

        <Panel
          eyebrow="Attention"
          title="Overdue tasks"
          className="overdue-panel"
          action={<span className="count-badge">{overdueTasks.length}</span>}
        >
          <div className="task-list">
            {overdueTasks.map((task) => (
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
        </Panel>

        <Panel eyebrow="Squad" title="Team activity" className="activity-panel">
          <MemberList members={teamMembers} />
        </Panel>
      </section>
    </div>
  )
}
