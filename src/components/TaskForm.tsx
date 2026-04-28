import { MaterialIcon } from './MaterialIcon'
import type { FormSubmitHandler, SelectOption } from './types'

type TaskFormProps = {
  projects: SelectOption[]
  members: SelectOption[]
  onSubmit?: FormSubmitHandler
}

export function TaskForm({ projects, members, onSubmit }: TaskFormProps) {
  return (
    <form className="comic-form" onSubmit={onSubmit}>
      <label>
        <span>Task title</span>
        <input name="title" placeholder="Launch checklist" />
      </label>
      <label>
        <span>Project</span>
        <select name="project" defaultValue={projects[0]?.value}>
          {projects.map((project) => (
            <option value={project.value} key={project.value}>
              {project.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Owner</span>
        <select name="owner" defaultValue={members[0]?.value}>
          {members.map((member) => (
            <option value={member.value} key={member.value}>
              {member.label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit">
        <MaterialIcon name="add_task" />
        <span>Create task</span>
      </button>
    </form>
  )
}
