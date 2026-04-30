"use client";

import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import { Textarea } from "@/src/components/ui/textarea";
import {
  createTask,
  updateTask,
} from "@/src/features/projects/actions";
import type {
  ProjectDetails,
  ProjectTaskFilters,
  ProjectTaskSummary,
} from "@/src/features/projects/types";
import {
  taskPriorityOptions,
  taskStatusOptions,
} from "@/src/features/projects/types";

type ProjectDetailsViewProps = {
  project: ProjectDetails;
  projectSuccess?: string;
  projectError?: string;
};

const allAssigneesValue = "all";
const unassignedValue = "unassigned";
const noAssigneeValue = "none";

export default function ProjectDetailsView({
  project,
  projectSuccess,
  projectError,
}: ProjectDetailsViewProps) {
  const activeFilterCount =
    (project.taskFilters.status ? 1 : 0) +
    (project.taskFilters.assigneeId ? 1 : 0);

  return (
    <>
      <section className="neo-hero neo-project-hero">
        <div>
          <Badge className="mb-4">{project.workspace.name}</Badge>
          <h1>{project.title}</h1>
          <p>{project.description || "No description has been added yet."}</p>
        </div>
        <div className="neo-hero-actions">
          <Button asChild variant="neutral">
            <Link href="/projects">
              <NeoIcon name="leftArrow" size={20} /> Back
            </Link>
          </Button>
          {project.canManageTasks ? (
            <CreateTaskDialog project={project} />
          ) : (
            <Button type="button" variant="neutral" disabled>
              Read only
            </Button>
          )}
        </div>
      </section>

      {projectSuccess ? (
        <Alert>
          <NeoIcon name="check" size={24} />
          <AlertTitle>Project updated</AlertTitle>
          <AlertDescription>{projectSuccess}</AlertDescription>
        </Alert>
      ) : null}

      {projectError ? (
        <Alert>
          <NeoIcon name="attention" size={24} />
          <AlertTitle>Project needs attention</AlertTitle>
          <AlertDescription>{projectError}</AlertDescription>
        </Alert>
      ) : null}

      <section className="neo-section">
        <div className="neo-metric-strip">
          <div>
            <span>Tasks</span>
            <strong>{project.taskCount}</strong>
          </div>
          <div>
            <span>Filtered</span>
            <strong>{project.tasks.length}</strong>
          </div>
          <div>
            <span>Updated</span>
            <strong>{formatShortDate(project.updatedAt)}</strong>
          </div>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-project-overview">
          <Card>
            <CardHeader>
              <CardTitle>Project details</CardTitle>
              <CardDescription>Workspace scope and controls.</CardDescription>
            </CardHeader>
            <CardContent className="neo-detail-grid">
              <DetailBlock label="Workspace" value={project.workspace.name} detail={`/${project.workspace.slug}`} />
              <DetailBlock
                label="Access"
                value={project.canManageProject ? "Owner controls" : "Member task access"}
                detail={
                  project.canManageProject
                    ? "You can edit or archive this project from the project list."
                    : "You can manage tasks in this project."
                }
              />
              <DetailBlock
                label="Description"
                value={project.description || "No description"}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Task filters</CardTitle>
              <CardDescription>
                Narrow this project by status or assignee.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="neo-filter-form" action={`/projects/${project.id}`}>
                <label className="neo-field-label">
                  <span>Status</span>
                  <select
                    className="neo-native-select"
                    name="status"
                    defaultValue={project.taskFilters.status || ""}
                  >
                    <option value="">All statuses</option>
                    {taskStatusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="neo-field-label">
                  <span>Assignee</span>
                  <select
                    className="neo-native-select"
                    name="assignee"
                    defaultValue={project.taskFilters.assigneeId || allAssigneesValue}
                  >
                    <option value={allAssigneesValue}>All assignees</option>
                    <option value={unassignedValue}>Unassigned</option>
                    {project.members.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.fullName || member.email}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="neo-filter-actions">
                  <Button type="submit">
                    <NeoIcon name="filters" size={18} /> Apply
                  </Button>
                  {activeFilterCount > 0 ? (
                    <Button asChild variant="neutral">
                      <Link href={`/projects/${project.id}`}>Clear</Link>
                    </Button>
                  ) : null}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Project Tasks</h2>
            <p className="neo-section-subtitle">
              Create, assign, prioritize, schedule, and move tasks through the
              work lane.
            </p>
          </div>
          <Badge>{activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}</Badge>
        </div>

        {project.tasks.length > 0 ? (
          <div className="neo-task-list">
            {project.tasks.map((task) => (
              <TaskCard key={task.id} project={project} task={task} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="neo-empty-state">
                <NeoIcon name="folder" size={32} />
                <div>
                  <h3>No matching tasks</h3>
                  <p>
                    {activeFilterCount > 0
                      ? "Clear the filters or create a task that matches this view."
                      : "Create the first task for this project."}
                  </p>
                </div>
                {project.canManageTasks ? <CreateTaskDialog project={project} /> : null}
              </div>
            </CardContent>
          </Card>
        )}

        {project.taskCount > project.tasks.length ? (
          <p className="neo-section-subtitle">
            Showing the latest {project.tasks.length} of {project.taskCount} tasks.
            Use filters to narrow the list.
          </p>
        ) : null}
      </section>
    </>
  );
}

function DetailBlock({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="neo-workspace-focus">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {detail ? <p>{detail}</p> : null}
      </div>
    </div>
  );
}

function CreateTaskDialog({ project }: { project: ProjectDetails }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <NeoIcon name="add" size={20} /> New task
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={createTask} className="grid gap-4">
          <input type="hidden" name="projectId" value={project.id} />
          <TaskFilterHiddenInputs filters={project.taskFilters} />
          <DialogHeader>
            <DialogTitle>Create task</DialogTitle>
            <DialogDescription>
              Add a task to {project.title}.
            </DialogDescription>
          </DialogHeader>
          <TaskFields project={project} />
          <DialogFooter>
            <Button type="submit">
              <NeoIcon name="add" size={18} /> Create task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TaskCard({
  project,
  task,
}: {
  project: ProjectDetails;
  task: ProjectTaskSummary;
}) {
  return (
    <article className="neo-task-card">
      <div className="neo-task-card-main">
        <div>
          <h3>{task.title}</h3>
          <p>{task.description || "No task description."}</p>
        </div>
        <div className="neo-task-badges">
          <Badge>{formatEnum(task.status)}</Badge>
          <Badge>{formatEnum(task.priority)}</Badge>
        </div>
      </div>

      <dl className="neo-task-meta">
        <div>
          <dt>Assignee</dt>
          <dd>{task.assignee?.fullName || task.assignee?.email || "Unassigned"}</dd>
        </div>
        <div>
          <dt>Due</dt>
          <dd>{task.dueDate ? formatDate(task.dueDate) : "No due date"}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{formatDate(task.updatedAt)}</dd>
        </div>
      </dl>

      {project.canManageTasks ? (
        <form action={updateTask} className="neo-task-controls">
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="taskId" value={task.id} />
          <TaskFilterHiddenInputs filters={project.taskFilters} />
          <label className="neo-field-label">
            <span>Status</span>
            <select
              className="neo-native-select"
              name="status"
              defaultValue={task.status}
            >
              {taskStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="neo-field-label">
            <span>Priority</span>
            <select
              className="neo-native-select"
              name="priority"
              defaultValue={task.priority}
            >
              {taskPriorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="neo-field-label">
            <span>Assignee</span>
            <select
              className="neo-native-select"
              name="assigneeId"
              defaultValue={task.assignee?.id || noAssigneeValue}
            >
              <option value={noAssigneeValue}>Unassigned</option>
              {project.members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.fullName || member.email}
                </option>
              ))}
            </select>
          </label>
          <label className="neo-field-label">
            <span>Due date</span>
            <Input
              type="date"
              name="dueDate"
              defaultValue={toDateInputValue(task.dueDate)}
            />
          </label>
          <Button type="submit">
            <NeoIcon name="check" size={18} /> Save
          </Button>
        </form>
      ) : null}
    </article>
  );
}

function TaskFields({ project }: { project: ProjectDetails }) {
  return (
    <div className="grid gap-4">
      <div className="auth-field-group">
        <Label htmlFor="task-title">Task title</Label>
        <Input
          id="task-title"
          name="title"
          minLength={2}
          maxLength={160}
          placeholder="Draft client rollout plan"
          required
        />
      </div>
      <div className="auth-field-group">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          name="description"
          maxLength={800}
          placeholder="What needs to happen, and what does done look like?"
        />
      </div>
      <div className="neo-task-form-grid">
        <label className="neo-field-label">
          <span>Status</span>
          <select className="neo-native-select" name="status" defaultValue="TODO">
            {taskStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="neo-field-label">
          <span>Priority</span>
          <select className="neo-native-select" name="priority" defaultValue="MEDIUM">
            {taskPriorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="neo-field-label">
          <span>Assignee</span>
          <select className="neo-native-select" name="assigneeId" defaultValue={noAssigneeValue}>
            <option value={noAssigneeValue}>Unassigned</option>
            {project.members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.fullName || member.email}
              </option>
            ))}
          </select>
        </label>
        <label className="neo-field-label">
          <span>Due date</span>
          <Input type="date" name="dueDate" />
        </label>
      </div>
    </div>
  );
}

function TaskFilterHiddenInputs({ filters }: { filters: ProjectTaskFilters }) {
  return (
    <>
      {filters.status ? (
        <input type="hidden" name="filterStatus" value={filters.status} />
      ) : null}
      {filters.assigneeId ? (
        <input type="hidden" name="filterAssignee" value={filters.assigneeId} />
      ) : null}
    </>
  );
}

function toDateInputValue(value: string | null) {
  if (!value) {
    return "";
  }

  return value.slice(0, 10);
}

function formatEnum(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}
