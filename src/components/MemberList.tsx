import { TaskStatusBadge } from './TaskStatusBadge'
import type { Member } from './types'

type MemberListProps = {
  members: Member[]
}

export function MemberList({ members }: MemberListProps) {
  return (
    <div className="member-list">
      {members.map((member) => (
        <div className="member-item" key={member.name}>
          <span className="avatar">{member.name.slice(0, 1)}</span>
          <div>
            <strong>{member.name}</strong>
            <p>{member.role}</p>
          </div>
          {member.status ? <TaskStatusBadge status={member.status} /> : null}
        </div>
      ))}
    </div>
  )
}
