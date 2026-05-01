"use client";

import Link from "next/link";
import { useEffect, useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/src/lib/utils";

import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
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
import { SubmitButton } from "@/src/components/ui/submit-button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { Textarea } from "@/src/components/ui/textarea";
import {
  addTaskComment,
  addTaskAttachment,
  addTaskTimeEntry,
  assignTaskLabel,
  createProjectTemplate,
  createTaskLabel,
  createTask,
  moveTaskStatus,
  summarizeTaskWithAi,
  updateTask,
} from "@/src/features/projects/actions";
import { createOptionalClient } from "@/src/lib/supabase/client";
import type {
  ProjectDetails,
  ProjectTaskActivity,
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
  const router = useRouter();
  const activeFilterCount =
    (project.taskFilters.status ? 1 : 0) +
    (project.taskFilters.assigneeId ? 1 : 0);
  const taskStats = getTaskStats(project.tasks);
  const compactMemberView =
    project.requiresOwnerReview &&
    !project.canAssignTasks &&
    !project.canReviewTasks;

  useEffect(() => {
    const supabase = createOptionalClient();

    if (!supabase) {
      return;
    }

    const channel = supabase
      .channel(`project-${project.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "Task",
          filter: `projectId=eq.${project.id}`,
        },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "TaskActivity",
        },
        () => router.refresh(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [project.id, router]);

  const accessLabel = project.canManageProject
    ? "Admin"
    : project.canCreateTasks
      ? "Contributor"
      : "Viewer";
  const totalTrackedMinutes = project.tasks.reduce(
    (total, task) => total + task.totalMinutes,
    0,
  );
  const hasProjectTools =
    project.canManageLabels || project.canCreateTemplates;

  return (
    <>
      <section className="neo-hero neo-project-hero">
        <div>
          <div className="neo-hero-eyebrow">
            <Badge>{project.workspace.name}</Badge>
            <Badge variant="neutral">{accessLabel}</Badge>
          </div>
          <h1>{project.title}</h1>
          {project.description ? <p>{project.description}</p> : null}
        </div>
        <div className="neo-hero-actions">
          <Button asChild variant="neutral" size="sm">
            <Link href="/projects" aria-label="Back to projects">
              <NeoIcon name="leftArrow" size={18} /> Back
            </Link>
          </Button>
          {project.canCreateTasks ? <CreateTaskDialog project={project} /> : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="neutral" size="sm" aria-label="More project actions">
                <NeoIcon name="menu" size={18} /> More
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Project</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href={`/projects/${project.id}/report`}>
                  <NeoIcon name="download" size={16} /> Download PDF report
                </Link>
              </DropdownMenuItem>
              {hasProjectTools ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Tools</DropdownMenuLabel>
                  {project.canManageLabels ? (
                    <ProjectToolsDropdownItem
                      project={project}
                      type="label"
                    />
                  ) : null}
                  {project.canCreateTemplates ? (
                    <ProjectToolsDropdownItem
                      project={project}
                      type="template"
                    />
                  ) : null}
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </section>

      {projectSuccess ? (
        <Alert className="animate-in fade-in zoom-in duration-300">
          <NeoIcon name="check" size={24} />
          <AlertTitle>Project updated</AlertTitle>
          <AlertDescription>{projectSuccess}</AlertDescription>
        </Alert>
      ) : null}
      {projectError ? (
        <Alert className="animate-in fade-in zoom-in duration-300 border-danger/50 bg-danger/10">
          <NeoIcon name="attention" size={24} className="text-danger" />
          <AlertTitle className="text-danger">Action failed</AlertTitle>
          <AlertDescription>{projectError}</AlertDescription>
        </Alert>
      ) : null}

      {!compactMemberView ? (
        <div className="neo-priority-strip" aria-label="Project task health">
          <div>
            <span>Open</span>
            <strong>{taskStats.open}</strong>
            <p>{taskStats.completed} completed</p>
          </div>
          <div>
            <span>In progress</span>
            <strong>{taskStats.inProgress}</strong>
            <p>Active work</p>
          </div>
          <div>
            <span>Overdue</span>
            <strong>{taskStats.overdue}</strong>
            <p>{taskStats.dueSoon} due soon</p>
          </div>
          <div>
            <span>Tracked time</span>
            <strong>{formatMinutes(totalTrackedMinutes)}</strong>
            <p>Updated {formatShortDate(project.updatedAt)}</p>
          </div>
        </div>
      ) : null}

      {compactMemberView ? (
        <ProjectTaskList
          project={project}
          activeFilterCount={activeFilterCount}
          compactMemberView
        />
      ) : (
        <Tabs defaultValue="tasks" className="neo-tabs">
          <TabsList
            className="grid h-auto w-full grid-cols-2 sm:grid-cols-4 gap-1 p-1"
            aria-label="Project views"
          >
            <TabsTrigger value="tasks" className="gap-2 py-2">
              <NeoIcon name="folder" size={16} /> Tasks
            </TabsTrigger>
            <TabsTrigger value="board" className="gap-2 py-2">
              <NeoIcon name="layout" size={16} /> Board
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-2 py-2">
              <NeoIcon name="time" size={16} /> Calendar
            </TabsTrigger>
            <TabsTrigger value="insights" className="gap-2 py-2">
              <NeoIcon name="analytics" size={16} /> Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="mt-4 grid gap-4">
            <TaskFilterBar project={project} activeFilterCount={activeFilterCount} />
            <ProjectTaskList
              project={project}
              activeFilterCount={activeFilterCount}
            />
          </TabsContent>

          <TabsContent value="board" className="mt-4">
            <KanbanBoard project={project} />
          </TabsContent>

          <TabsContent value="calendar" className="mt-4">
            <CalendarView project={project} />
          </TabsContent>

          <TabsContent value="insights" className="mt-4 grid gap-4">
            <ProjectTrackingDashboard project={project} stats={taskStats} />
            <section className="neo-section">
              <div className="neo-section-header">
                <h2 className="neo-section-title">Recent Updates</h2>
              </div>
              <ActivityLog
                activities={project.recentActivity}
                emptyLabel="No project activity yet."
              />
            </section>
          </TabsContent>
        </Tabs>
      )}
    </>
  );
}

function TaskFilterBar({
  project,
  activeFilterCount,
}: {
  project: ProjectDetails;
  activeFilterCount: number;
}) {
  return (
    <form
      className="neo-filter-bar"
      action={`/projects/${project.id}`}
      role="search"
      aria-label="Filter project tasks"
    >
      <label className="neo-field-label">
        <span className="sr-only">Status</span>
        <select
          className="neo-native-select"
          name="status"
          defaultValue={project.taskFilters.status || ""}
          aria-label="Filter by status"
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
        <span className="sr-only">Assignee</span>
        <select
          className="neo-native-select"
          name="assignee"
          defaultValue={project.taskFilters.assigneeId || allAssigneesValue}
          aria-label="Filter by assignee"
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
      <SubmitButton size="sm" pendingLabel="Applying…">
        <NeoIcon name="filters" size={16} /> Apply
      </SubmitButton>
      {activeFilterCount > 0 ? (
        <Button asChild variant="neutral" size="sm">
          <Link href={`/projects/${project.id}`}>Clear</Link>
        </Button>
      ) : null}
    </form>
  );
}

function ProjectTaskList({
  project,
  activeFilterCount,
  compactMemberView = false,
}: {
  project: ProjectDetails;
  activeFilterCount: number;
  compactMemberView?: boolean;
}) {
  if (project.tasks.length === 0) {
    return (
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
            {project.canCreateTasks ? (
              <CreateTaskDialog project={project} />
            ) : null}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {compactMemberView ? (
        <p className="neo-section-subtitle">
          Update your assigned work. Done tasks go to owner review automatically.
        </p>
      ) : null}
      <div className="neo-task-list">
        {project.tasks.map((task) => (
          <TaskCard key={task.id} project={project} task={task} />
        ))}
      </div>
      {project.taskCount > project.tasks.length ? (
        <p className="neo-section-subtitle">
          Showing the latest {project.tasks.length} of {project.taskCount}{" "}
          tasks. Use filters to narrow the list.
        </p>
      ) : null}
    </>
  );
}

function ProjectToolsDropdownItem({
  project,
  type,
}: {
  project: ProjectDetails;
  type: "label" | "template";
}) {
  const [open, setOpen] = useState(false);
  const isLabel = type === "label";
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
          <NeoIcon name={isLabel ? "bookmark" : "add"} size={16} />
          {isLabel ? "Add label" : "Save as template"}
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent>
        <form
          action={isLabel ? createTaskLabel : createProjectTemplate}
          className="grid gap-4"
        >
          <input type="hidden" name="projectId" value={project.id} />
          <TaskFilterHiddenInputs filters={project.taskFilters} />
          <DialogHeader>
            <DialogTitle>{isLabel ? "Add label" : "Save template"}</DialogTitle>
            <DialogDescription>
              {isLabel
                ? "Reusable categories you can attach to tasks."
                : "Reuse this project's structure as a starting point for new projects."}
            </DialogDescription>
          </DialogHeader>
          {isLabel ? (
            <>
              <div className="auth-field-group">
                <Label htmlFor="label-name">Name</Label>
                <Input
                  id="label-name"
                  name="name"
                  maxLength={32}
                  placeholder="Client…"
                  autoComplete="off"
                  required
                />
              </div>
              <div className="auth-field-group">
                <Label htmlFor="label-color">Color</Label>
                <Input
                  id="label-color"
                  name="color"
                  defaultValue="#ffd54b"
                  pattern="#[0-9a-fA-F]{6}"
                />
              </div>
            </>
          ) : (
            <div className="auth-field-group">
              <Label htmlFor="template-name">Template name</Label>
              <Input
                id="template-name"
                name="name"
                maxLength={100}
                placeholder="Launch checklist…"
                autoComplete="off"
                required
              />
            </div>
          )}
          <DialogFooter>
            <SubmitButton pendingLabel="Saving…">
              <NeoIcon name="check" size={18} /> Save
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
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
            <SubmitButton pendingLabel="Creating…">
              <NeoIcon name="add" size={18} /> Create task
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function KanbanBoard({ project }: { project: ProjectDetails }) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function moveTask(status: string) {
    if (!draggedTaskId) {
      return;
    }

    startTransition(async () => {
      await moveTaskStatus({
        projectId: project.id,
        taskId: draggedTaskId,
        status,
      });
      setDraggedTaskId(null);
    });
  }

  return (
    <section className="neo-section">
      <div className="neo-section-header">
        <h2 className="neo-section-title">Kanban Board</h2>
        <Badge>{isPending ? "Moving…" : "Live board"}</Badge>
      </div>
      <div className={cn("neo-kanban-board transition-opacity duration-300", isPending && "opacity-60")}>
        {taskStatusOptions.map((status) => {
          const laneTasks = project.tasks.filter(
            (task) => task.status === status.value,
          );

          return (
            <section
              className="neo-kanban-lane"
              key={status.value}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => moveTask(status.value)}
            >
              <div className="neo-kanban-lane-header">
                <h3>{status.label}</h3>
                <Badge>{laneTasks.length}</Badge>
              </div>
              {laneTasks.length > 0 ? (
                laneTasks.map((task) => (
                  <article
                    draggable={task.canUpdate || project.canReviewTasks}
                    className={`neo-kanban-card ${task.canUpdate || project.canReviewTasks ? "is-draggable" : "is-locked"} cursor-pointer`}
                    key={task.id}
                    onDragStart={() => {
                      if (task.canUpdate || project.canReviewTasks) {
                        setDraggedTaskId(task.id);
                      }
                    }}
                    onClick={() => {
                      const el = document.getElementById(`task-${task.id}`);
                      if (el) {
                        el.scrollIntoView({ behavior: "smooth", block: "center" });
                        el.classList.add("neo-highlight-pulse");
                        setTimeout(() => el.classList.remove("neo-highlight-pulse"), 1500);
                      }
                    }}
                    aria-label={`${task.title}, ${formatEnum(task.status)}`}
                  >
                    <strong>{task.title}</strong>
                    <span>
                      {task.assignee?.fullName ||
                        task.assignee?.email ||
                        "Unassigned"}
                    </span>
                    <div className="neo-task-badges">
                      <Badge>{formatEnum(task.priority)}</Badge>
                      {task.labels.map((label) => (
                        <Badge
                          className="neo-label-badge"
                          key={label.id}
                          style={{
                            backgroundColor: label.color,
                            color: getReadableLabelTextColor(label.color),
                          }}
                        >
                          {label.name}
                        </Badge>
                      ))}
                    </div>
                  </article>
                ))
              ) : (
                <p className="neo-muted-copy">Drop tasks here.</p>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function ProjectTrackingDashboard({
  project,
  stats,
}: {
  project: ProjectDetails;
  stats: ReturnType<typeof getTaskStats>;
}) {
  const completionRate =
    project.tasks.length > 0
      ? Math.round((stats.completed / project.tasks.length) * 100)
      : 0;
  const statusBreakdown = taskStatusOptions.map((status) => ({
    ...status,
    count: project.tasks.filter((task) => task.status === status.value).length,
  }));
  const priorityBreakdown = taskPriorityOptions.map((priority) => ({
    ...priority,
    count: project.tasks.filter((task) => task.priority === priority.value).length,
  }));
  const assigneeLoad = getAssigneeLoad(project.tasks);
  const labelCoverage = project.tasks.filter((task) => task.labels.length > 0).length;
  const totalComments = project.tasks.reduce(
    (total, task) => total + task.commentCount,
    0,
  );
  const atRiskCount = project.tasks.filter(
    (task) => task.status !== "DONE" && (isOverdue(task) || task.priority === "URGENT"),
  ).length;

  return (
    <section className="neo-section">
      <div className="neo-section-header">
        <h2 className="neo-section-title">Project Tracking</h2>
        <Badge>{completionRate}% complete</Badge>
      </div>

      <div className="neo-tracking-grid">
        <Card className="neo-tracking-panel">
          <CardHeader>
            <CardTitle>Execution Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="neo-progress-shell" aria-label={`Project is ${completionRate}% complete`}>
              <div
                className="neo-progress-fill"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <div className="neo-tracking-kpis">
              <DetailBlock
                label="Completed"
                value={`${stats.completed}/${project.tasks.length}`}
                detail="Tasks done"
              />
              <DetailBlock
                label="At risk"
                value={`${atRiskCount}`}
                detail="Overdue or urgent open tasks"
              />
              <DetailBlock
                label="Unassigned"
                value={`${stats.unassigned}`}
                detail="Needs an owner"
              />
              <DetailBlock
                label="Time"
                value={formatMinutes(stats.totalMinutes)}
                detail="Tracked work"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Pipeline</CardTitle>
          </CardHeader>
          <CardContent className="neo-tracking-list">
            {statusBreakdown.map((item) => (
              <TrackingMeter
                key={item.value}
                label={item.label}
                value={item.count}
                total={project.tasks.length}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Priority Control</CardTitle>
          </CardHeader>
          <CardContent className="neo-tracking-list">
            {priorityBreakdown.map((item) => (
              <TrackingMeter
                key={item.value}
                label={item.label}
                value={item.count}
                total={project.tasks.length}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workload</CardTitle>
          </CardHeader>
          <CardContent className="neo-tracking-list">
            {assigneeLoad.slice(0, 6).map((item) => (
              <TrackingMeter
                key={item.name}
                label={item.name}
                value={item.count}
                total={Math.max(1, project.tasks.length)}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Collaboration</CardTitle>
          </CardHeader>
          <CardContent className="neo-tracking-kpis">
            <DetailBlock
              label="Comments"
              value={`${totalComments}`}
              detail="Task discussions"
            />
            <DetailBlock
              label="Attachments"
              value={`${stats.attachments}`}
              detail="Linked resources"
            />
            <DetailBlock
              label="Labeled"
              value={`${labelCoverage}`}
              detail="Categorized tasks"
            />
            <DetailBlock
              label="Recent"
              value={`${project.recentActivity.length}`}
              detail="Activity events"
            />
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function TrackingMeter({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="neo-tracking-meter">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="neo-progress-shell" aria-hidden="true">
        <div className="neo-progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function CalendarView({ project }: { project: ProjectDetails }) {
  const datedTasks = project.tasks
    .filter((task) => task.dueDate)
    .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));

  return (
    <section className="neo-section">
      <div className="neo-section-header">
        <h2 className="neo-section-title">Calendar View</h2>
        <Badge>{datedTasks.length} dated</Badge>
      </div>
      {datedTasks.length > 0 ? (
        <div className="neo-calendar-list">
          {datedTasks.map((task) => (
            <article
              className="neo-calendar-item cursor-pointer hover:opacity-80 transition-opacity"
              key={task.id}
              onClick={() => {
                const el = document.getElementById(`task-${task.id}`);
                if (el) {
                  el.scrollIntoView({ behavior: "smooth", block: "center" });
                  el.classList.add("neo-highlight-pulse");
                  setTimeout(() => el.classList.remove("neo-highlight-pulse"), 1500);
                }
              }}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  const el = document.getElementById(`task-${task.id}`);
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "center" });
                    el.classList.add("neo-highlight-pulse");
                    setTimeout(() => el.classList.remove("neo-highlight-pulse"), 1500);
                  }
                }
              }}
            >
              <time>{formatDate(task.dueDate || task.updatedAt)}</time>
              <div>
                <strong>{task.title}</strong>
                <p>
                  {formatEnum(task.status)} · {formatEnum(task.priority)}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <p className="neo-muted-copy">
              Set due dates on tasks to populate the calendar.
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

function TaskCard({
  project,
  task,
}: {
  project: ProjectDetails;
  task: ProjectTaskSummary;
}) {
  const compactTaskView =
    project.requiresOwnerReview &&
    !project.canAssignTasks &&
    !project.canReviewTasks;
  const canEditTaskFields = task.canUpdate || project.canReviewTasks;
  const canEditAssignee = project.canAssignTasks;
  const canSubmitTaskUpdate =
    canEditTaskFields || canEditAssignee || project.canReviewTasks;
  const dueState = getDueState(task);

  return (
    <article id={`task-${task.id}`} className={`neo-task-card ${dueState.className}`}>
      <details className="neo-task-details">
        <summary className="neo-task-summary-trigger">
      <div className="neo-task-card-main">
        <div>
          <div className="neo-task-eyebrow">
            <Badge className={getStatusClass(task.status)}>
              {formatEnum(task.status)}
            </Badge>
            <Badge className={getPriorityClass(task.priority)}>
              {formatEnum(task.priority)} priority
            </Badge>
            {task.canUpdate ? (
              <Badge variant="neutral">Assigned to you</Badge>
            ) : null}
          </div>
          <h3>{task.title}</h3>
          <p>{getTaskSummary(task)}</p>
        </div>
        <div className="neo-task-badges">
          <Badge className={dueState.badgeClass}>{dueState.label}</Badge>
          {task.labels.map((label) => (
            <Badge
              className="neo-label-badge"
              key={label.id}
              style={{
                backgroundColor: label.color,
                color: getReadableLabelTextColor(label.color),
              }}
            >
              {label.name}
            </Badge>
          ))}
          <span className="neo-expand-indicator">
            <span className="is-collapsed">Show details</span>
            <span className="is-expanded">Hide details</span>
          </span>
        </div>
      </div>

      <dl className="neo-task-meta">
        <div>
          <dt>Assignee</dt>
          <dd>
            {task.assignee ? (
              <div
                style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
              >
                <span>{task.assignee.fullName || task.assignee.email}</span>
                {task.assignee.id === project.currentUserId && (
                  <Badge variant="neutral">You</Badge>
                )}
              </div>
            ) : (
              "Unassigned"
            )}
          </dd>
        </div>
        <div>
          <dt>Due</dt>
          <dd>{task.dueDate ? formatDate(task.dueDate) : "No due date"}</dd>
        </div>
        {!compactTaskView ? (
          <>
            <div>
              <dt>Updated</dt>
              <dd>{formatDate(task.updatedAt)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{formatMinutes(task.totalMinutes)}</dd>
            </div>
          </>
        ) : null}
      </dl>
        </summary>

      <div className="neo-task-expanded">
        {task.description ? (
          <div className="neo-task-description">
            <span>Description</span>
            <p>{task.description}</p>
          </div>
        ) : null}

      {canSubmitTaskUpdate ? (
        <form action={updateTask} className="neo-task-controls">
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="taskId" value={task.id} />
          <TaskFilterHiddenInputs filters={project.taskFilters} />
          <label className="neo-field-label">
            <span>Status</span>
            {!canEditTaskFields ? (
              <input type="hidden" name="status" value={task.status} />
            ) : null}
            <select
              className="neo-native-select"
              name="status"
              defaultValue={task.status}
              disabled={!canEditTaskFields}
            >
              {getTaskStatusOptions(project, task).map((option) => (
                <option key={option.value} value={option.value}>
                  {project.requiresOwnerReview &&
                  !project.canReviewTasks &&
                  option.value === "DONE"
                    ? "Done - submit for review"
                    : option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="neo-field-label">
            <span>Priority</span>
            {!canEditTaskFields ? (
              <input type="hidden" name="priority" value={task.priority} />
            ) : null}
            <select
              className="neo-native-select"
              name="priority"
              defaultValue={task.priority}
              disabled={!canEditTaskFields}
            >
              {taskPriorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {canEditAssignee ? (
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
          ) : (
            <input
              type="hidden"
              name="assigneeId"
              value={task.assignee?.id || noAssigneeValue}
            />
          )}
          <label className="neo-field-label">
            <span>Due date</span>
            <DatePickerField
              name="dueDate"
              defaultValue={toDateInputValue(task.dueDate)}
              disabled={!canEditTaskFields}
            />
          </label>
          <SubmitButton pendingLabel="Saving…">
            <NeoIcon name="check" size={18} /> Save
          </SubmitButton>
        </form>
      ) : null}

      <div className="neo-task-support-grid">
        <TaskComments project={project} task={task} />
        <div className="neo-task-activity-panel">
          <h4>Activity log</h4>
          <ActivityLog
            activities={task.activities}
            emptyLabel="No task activity yet."
            compact
          />
        </div>
      </div>

      {!compactTaskView ? (
        <TaskResourcePanel project={project} task={task} />
      ) : null}
      </div>
      </details>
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
          placeholder="Draft client rollout plan…"
          autoComplete="off"
          required
        />
      </div>
      <div className="auth-field-group">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          name="description"
          maxLength={800}
          placeholder="What needs to happen, and what does done look like…"
        />
      </div>
      <div className="neo-task-form-grid">
        <label className="neo-field-label">
          <span>Status</span>
          <select
            className="neo-native-select"
            name="status"
            defaultValue="TODO"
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
            defaultValue="MEDIUM"
          >
            {taskPriorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {project.canAssignTasks ? (
          <label className="neo-field-label">
            <span>Assignee</span>
            <select
              className="neo-native-select"
              name="assigneeId"
              defaultValue={noAssigneeValue}
            >
              <option value={noAssigneeValue}>Unassigned</option>
              {project.members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.fullName || member.email}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <input type="hidden" name="assigneeId" value={noAssigneeValue} />
        )}
        <label className="neo-field-label">
          <span>Due date</span>
          <DatePickerField name="dueDate" />
        </label>
      </div>
    </div>
  );
}

function TaskResourcePanel({
  project,
  task,
}: {
  project: ProjectDetails;
  task: ProjectTaskSummary;
}) {
  return (
    <div className="neo-resource-grid">
      <div className="neo-resource-panel">
        <h4>Attachments</h4>
        {task.attachments.length > 0 ? (
          <div className="neo-resource-list">
            {task.attachments.map((attachment) => (
              <a
                href={attachment.url}
                key={attachment.id}
                target="_blank"
                rel="noreferrer"
              >
                <NeoIcon name="download" size={18} /> {attachment.name}
              </a>
            ))}
          </div>
        ) : (
          <p className="neo-muted-copy">No attachments yet.</p>
        )}
        {task.canUpdate ? (
          <form action={addTaskAttachment} className="neo-tool-form">
            <input type="hidden" name="projectId" value={project.id} />
            <input type="hidden" name="taskId" value={task.id} />
            <TaskFilterHiddenInputs filters={project.taskFilters} />
            <Input
              name="name"
              maxLength={120}
              placeholder="Spec file…"
              autoComplete="off"
              required
            />
            <Input
              name="url"
              type="url"
              maxLength={2000}
              placeholder="https://…"
              autoComplete="off"
              required
            />
            <SubmitButton variant="neutral" pendingLabel="Attaching…">
              <NeoIcon name="add" size={18} /> Attach
            </SubmitButton>
          </form>
        ) : null}
      </div>

      <div className="neo-resource-panel">
        <h4>Labels and time</h4>
        {project.canManageLabels || task.canUpdate ? (
          <div className="grid gap-3">
            {project.canManageLabels ? (
              <form action={assignTaskLabel} className="neo-tool-form">
                <input type="hidden" name="projectId" value={project.id} />
                <input type="hidden" name="taskId" value={task.id} />
                <TaskFilterHiddenInputs filters={project.taskFilters} />
                <select className="neo-native-select" name="labelId" required>
                  <option value="">Choose label</option>
                  {project.labels.map((label) => (
                    <option key={label.id} value={label.id}>
                      {label.name}
                    </option>
                  ))}
                </select>
                <SubmitButton variant="neutral" pendingLabel="Adding…">
                  <NeoIcon name="bookmark" size={18} /> Add label
                </SubmitButton>
              </form>
            ) : null}
            {task.canUpdate ? (
              <form action={addTaskTimeEntry} className="neo-tool-form">
                <input type="hidden" name="projectId" value={project.id} />
                <input type="hidden" name="taskId" value={task.id} />
                <TaskFilterHiddenInputs filters={project.taskFilters} />
                <Input
                  name="minutes"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1440}
                  placeholder="Minutes…"
                  required
                />
                <Input
                  name="note"
                  maxLength={240}
                  placeholder="Optional note…"
                  autoComplete="off"
                />
                <SubmitButton variant="neutral" pendingLabel="Tracking…">
                  <NeoIcon name="time" size={18} /> Track
                </SubmitButton>
              </form>
            ) : null}
          </div>
        ) : null}
        {task.timeEntries.length > 0 ? (
          <div className="neo-resource-list">
            {task.timeEntries.slice(0, 3).map((entry) => (
              <span key={entry.id}>
                {formatMinutes(entry.minutes)} by{" "}
                {entry.author.fullName || entry.author.email}
              </span>
            ))}
          </div>
        ) : (
          <p className="neo-muted-copy">No time tracked yet.</p>
        )}
      </div>

      <div className="neo-resource-panel">
        <h4>AI task summarizer</h4>
        <p className="neo-muted-copy">
          Generates a short manager-ready summary from task details, comments,
          and activity.
        </p>
        {task.canUpdate ? (
          <form action={summarizeTaskWithAi}>
            <input type="hidden" name="projectId" value={project.id} />
            <input type="hidden" name="taskId" value={task.id} />
            <TaskFilterHiddenInputs filters={project.taskFilters} />
            <SubmitButton variant="neutral" pendingLabel="Summarizing…">
              <NeoIcon name="analytics" size={18} /> Summarize
            </SubmitButton>
          </form>
        ) : null}
      </div>
    </div>
  );
}

function TaskComments({
  project,
  task,
}: {
  project: ProjectDetails;
  task: ProjectTaskSummary;
}) {
  return (
    <div className="neo-task-comments">
      <div className="neo-task-panel-header">
        <h4>Comments</h4>
        <Badge>{task.commentCount}</Badge>
      </div>
      {task.comments.length > 0 ? (
        <div className="neo-comment-list">
          {task.comments.map((comment) => (
            <article className="neo-comment" key={comment.id}>
              <div>
                <strong>
                  {comment.author.fullName || comment.author.email}
                </strong>
                <span>{formatShortDate(comment.createdAt)}</span>
              </div>
              <p>{comment.content}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="neo-muted-copy">No comments yet.</p>
      )}
      {project.canComment ? (
        <form action={addTaskComment} className="neo-comment-form">
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="taskId" value={task.id} />
          <TaskFilterHiddenInputs filters={project.taskFilters} />
          <Textarea
            name="content"
            maxLength={1200}
            placeholder="Add an update, blocker, or decision…"
            required
          />
          <SubmitButton variant="neutral" pendingLabel="Commenting…">
            <NeoIcon name="message" size={18} /> Comment
          </SubmitButton>
        </form>
      ) : null}
    </div>
  );
}

function ActivityLog({
  activities,
  emptyLabel,
  compact = false,
}: {
  activities: ProjectTaskActivity[];
  emptyLabel: string;
  compact?: boolean;
}) {
  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="neo-muted-copy">{emptyLabel}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className={compact ? "neo-activity-list is-compact" : "neo-activity-list"}
    >
      {activities.map((activity) => (
        <article className="neo-activity-item" key={activity.id}>
          <NeoIcon
            name={activity.action === "COMMENT_ADDED" ? "message" : "time"}
            size={22}
          />
          <div>
            <div className="neo-activity-heading">
              <strong>{activity.summary}</strong>
              <span>{formatShortDate(activity.createdAt)}</span>
            </div>
            <p>
              {activity.actor.fullName || activity.actor.email}
              {compact ? null : ` on ${activity.task.title}`}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

function DatePickerField({
  name,
  defaultValue = "",
  disabled = false,
}: {
  name: string;
  defaultValue?: string;
  disabled?: boolean;
}) {
  const pickerId = useId();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    defaultValue ? new Date(`${defaultValue}T12:00:00`) : undefined,
  );
  const dateValue = selectedDate
    ? toDateInputValue(selectedDate.toISOString())
    : "";

  return (
    <Popover>
      <input type="hidden" name={name} value={dateValue} />
      <PopoverTrigger asChild>
        <Button
          id={pickerId}
          type="button"
          variant="neutral"
          className="neo-date-trigger"
          disabled={disabled}
        >
          <NeoIcon name="time" size={18} />
          {selectedDate
            ? formatDate(selectedDate.toISOString())
            : "No due date"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="neo-date-popover">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          initialFocus
        />
        <Button
          type="button"
          variant="neutral"
          className="neo-date-clear"
          onClick={() => setSelectedDate(undefined)}
          disabled={disabled}
        >
          Clear date
        </Button>
      </PopoverContent>
    </Popover>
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

function getTaskStats(tasks: ProjectTaskSummary[]) {
  return tasks.reduce(
    (stats, task) => {
      if (task.status === "DONE") {
        stats.completed += 1;
      } else {
        stats.open += 1;
      }

      if (task.status === "IN_PROGRESS") {
        stats.inProgress += 1;
      }

      if (isOverdue(task)) {
        stats.overdue += 1;
      }

      if (isDueSoon(task)) {
        stats.dueSoon += 1;
      }

      if (task.canUpdate) {
        stats.editable += 1;
      }

      if (!task.assignee) {
        stats.unassigned += 1;
      }

      stats.totalMinutes += task.totalMinutes;
      stats.attachments += task.attachments.length;

      return stats;
    },
    {
      open: 0,
      completed: 0,
      inProgress: 0,
      overdue: 0,
      dueSoon: 0,
      editable: 0,
      unassigned: 0,
      totalMinutes: 0,
      attachments: 0,
    },
  );
}

function getAssigneeLoad(tasks: ProjectTaskSummary[]) {
  const load = new Map<string, number>();

  tasks.forEach((task) => {
    const name = task.assignee?.fullName || task.assignee?.email || "Unassigned";
    load.set(name, (load.get(name) ?? 0) + 1);
  });

  return Array.from(load.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function getTaskSummary(task: ProjectTaskSummary) {
  const parts = [
    task.assignee?.fullName || task.assignee?.email || "Unassigned",
    task.dueDate ? `due ${formatShortDate(task.dueDate)}` : "no due date",
    `${task.commentCount} comment${task.commentCount === 1 ? "" : "s"}`,
    formatMinutes(task.totalMinutes),
  ];

  return parts.join(" | ");
}

function getStatusClass(status: string) {
  return `neo-status-badge is-${status.toLowerCase().replaceAll("_", "-")}`;
}

function getPriorityClass(priority: string) {
  return `neo-priority-badge is-${priority.toLowerCase()}`;
}

function getTaskStatusOptions(
  _project: ProjectDetails,
  _task: ProjectTaskSummary,
) {
  return taskStatusOptions;
}

function getDueState(task: ProjectTaskSummary) {
  if (!task.dueDate) {
    return {
      label: "No due date",
      className: "",
      badgeClass: "neo-due-badge",
    };
  }

  if (isOverdue(task)) {
    return {
      label: "Overdue",
      className: "is-overdue",
      badgeClass: "neo-due-badge is-overdue",
    };
  }

  if (isDueSoon(task)) {
    return {
      label: "Due soon",
      className: "is-due-soon",
      badgeClass: "neo-due-badge is-due-soon",
    };
  }

  return {
    label: `Due ${formatShortDate(task.dueDate)}`,
    className: "",
    badgeClass: "neo-due-badge",
  };
}

function isOverdue(task: ProjectTaskSummary) {
  if (!task.dueDate || task.status === "DONE") {
    return false;
  }

  const dueDate = new Date(task.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);
  return dueDate < today;
}

function isDueSoon(task: ProjectTaskSummary) {
  if (!task.dueDate || task.status === "DONE" || isOverdue(task)) {
    return false;
  }

  const dueDate = new Date(task.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);
  const daysUntilDue = Math.round(
    (dueDate.getTime() - today.getTime()) / 86_400_000,
  );
  return daysUntilDue <= 3;
}

function getReadableLabelTextColor(hexColor: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hexColor);

  if (!match) {
    return "var(--foreground)";
  }

  const value = match[1];
  const red = Number.parseInt(value.slice(0, 2), 16) / 255;
  const green = Number.parseInt(value.slice(2, 4), 16) / 255;
  const blue = Number.parseInt(value.slice(4, 6), 16) / 255;
  const luminance =
    0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);

  return luminance > 0.54 ? "#0b0b0b" : "#ffffff";
}

function toLinear(channel: number) {
  return channel <= 0.03928
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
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

function formatMinutes(minutes: number) {
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}
