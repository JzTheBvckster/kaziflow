import { DashboardCard, Panel, TaskStatusBadge } from '../components'

type Workspace = {
  label: string
  value: string
}

type WorkspacesPageProps = {
  workspaces: Workspace[]
}

export function WorkspacesPage({ workspaces }: WorkspacesPageProps) {
  return (
    <div className="page-stack">
      <section className="page-hero">
        <p className="eyebrow">Workspaces</p>
        <h1>Choose your command room</h1>
        <p>Separate squads, clients, and operational lanes without losing the big picture.</p>
      </section>

      <section className="summary-grid">
        <DashboardCard label="Total workspaces" value="4" detail="2 active today" tone="blue" />
        <DashboardCard label="Members" value="28" detail="Across all rooms" tone="green" />
        <DashboardCard label="Open tasks" value="96" detail="14 due this week" tone="amber" />
        <DashboardCard label="Alerts" value="3" detail="Needs attention" tone="red" />
      </section>

      <Panel eyebrow="Rooms" title="Workspace list">
        <div className="record-grid">
          {workspaces.map((workspace, index) => (
            <article className="record-card" key={workspace.value}>
              <div>
                <h3>{workspace.label}</h3>
                <p>{index % 2 === 0 ? 'Delivery and launch activity' : 'Planning and approvals'}</p>
              </div>
              <TaskStatusBadge status={index === 0 ? 'Active' : 'Ready'} tone="success" />
            </article>
          ))}
        </div>
      </Panel>
    </div>
  )
}
