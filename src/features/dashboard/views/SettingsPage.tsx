import { Panel, TaskStatusBadge } from '../components'

export function SettingsPage() {
  return (
    <div className="page-stack">
      <section className="page-hero">
        <p className="eyebrow">Settings</p>
        <h1>Control panel</h1>
        <p>Tune workspace preferences, notifications, access, and theme behavior.</p>
      </section>

      <section className="settings-grid">
        <Panel eyebrow="Account" title="Profile settings">
          <div className="settings-list">
            <div><span>Name</span><strong>Admin User</strong></div>
            <div><span>Email</span><strong>admin@kaziflow.app</strong></div>
            <div><span>Role</span><strong>Workspace captain</strong></div>
          </div>
        </Panel>

        <Panel eyebrow="Workspace" title="Preferences">
          <div className="settings-list">
            <div><span>Default view</span><strong>Dashboard</strong></div>
            <div><span>Alerts</span><TaskStatusBadge status="Enabled" tone="success" /></div>
            <div><span>Weekly report</span><TaskStatusBadge status="Friday" /></div>
          </div>
        </Panel>

        <Panel eyebrow="Security" title="Access">
          <div className="settings-list">
            <div><span>Two factor</span><TaskStatusBadge status="On" tone="success" /></div>
            <div><span>Sessions</span><strong>3 active</strong></div>
            <div><span>Data export</span><strong>Available</strong></div>
          </div>
        </Panel>
      </section>
    </div>
  )
}
