import { MaterialIcon } from './MaterialIcon'
import type { FormSubmitHandler, SelectOption } from './types'

type ProjectFormProps = {
  members: SelectOption[]
  onSubmit?: FormSubmitHandler
}

export function ProjectForm({ members, onSubmit }: ProjectFormProps) {
  return (
    <form className="comic-form" onSubmit={onSubmit}>
      <label>
        <span>Project name</span>
        <input name="name" placeholder="Client Portal" />
      </label>
      <label>
        <span>Lead</span>
        <select name="lead" defaultValue={members[0]?.value}>
          {members.map((member) => (
            <option value={member.value} key={member.value}>
              {member.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Due date</span>
        <input name="dueDate" type="date" />
      </label>
      <button type="submit">
        <MaterialIcon name="create_new_folder" />
        <span>Create project</span>
      </button>
    </form>
  )
}
