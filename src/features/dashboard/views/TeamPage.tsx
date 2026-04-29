import { DashboardCard, MemberList, Panel } from '../components'
import type { Member } from '../components'

type TeamPageProps = {
  members: Member[]
}

export function TeamPage({ members }: TeamPageProps) {
  return (
    <div className="page-stack">
      <section className="page-hero">
        <p className="eyebrow">Team</p>
        <h1>Squad activity</h1>
        <p>See ownership, availability, and who is driving each workstream.</p>
      </section>

      <section className="summary-grid">
        <DashboardCard label="Members" value="4" detail="Core delivery squad" tone="blue" />
        <DashboardCard label="Online" value="2" detail="Ready for handoff" tone="green" />
        <DashboardCard label="Focus" value="1" detail="Deep work active" tone="amber" />
        <DashboardCard label="Away" value="1" detail="Back later today" tone="teal" />
      </section>

      <Panel eyebrow="People" title="Team roster">
        <MemberList members={members} />
      </Panel>
    </div>
  )
}
