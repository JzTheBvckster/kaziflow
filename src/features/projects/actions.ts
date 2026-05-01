"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { z } from "zod";

import { prisma } from "@/src/lib/prisma";
import { createClient } from "@/src/lib/supabase/server";
import { getWorkspaceContext } from "@/src/features/workspaces/actions";
import { canWorkspace } from "@/src/features/workspaces/permissions";
import type {
  ProjectTaskFilters,
  ProjectDetails,
  ProjectListState,
  ProjectSummary,
  TaskPriorityValue,
  TaskStatusValue,
} from "@/src/features/projects/types";

const PROJECT_LIST_LIMIT = 100;
const PROJECT_TASK_DETAILS_LIMIT = 50;
const PROJECT_TASK_COMMENT_LIMIT = 3;
const PROJECT_TASK_ACTIVITY_LIMIT = 4;
const PROJECT_TASK_TIMEENTRIES_LIMIT = 10;
const PROJECT_TASK_ATTACHMENTS_LIMIT = 4;
const PROJECT_RECENT_ACTIVITY_LIMIT = 8;
const ALL_ASSIGNEES_FILTER = "all";
const UNASSIGNED_FILTER = "unassigned";
const NO_ASSIGNEE_VALUE = "none";
const TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "DONE",
] as const;
const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

const projectIdSchema = z.string().uuid("Choose a valid project.");
const projectTitleSchema = z
  .string()
  .trim()
  .min(2, "Project name must be at least 2 characters.")
  .max(120, "Project name must be 120 characters or fewer.");
const projectDescriptionSchema = z
  .string()
  .trim()
  .max(600, "Project description must be 600 characters or fewer.");
const taskIdSchema = z.string().uuid("Choose a valid task.");
const taskTitleSchema = z
  .string()
  .trim()
  .min(2, "Task title must be at least 2 characters.")
  .max(160, "Task title must be 160 characters or fewer.");
const taskDescriptionSchema = z
  .string()
  .trim()
  .max(800, "Task description must be 800 characters or fewer.");
const taskStatusSchema = z.enum(TASK_STATUSES);
const taskPrioritySchema = z.enum(TASK_PRIORITIES);
const optionalAssigneeSchema = z
  .string()
  .trim()
  .transform((value) => (value === "" || value === NO_ASSIGNEE_VALUE ? null : value))
  .pipe(z.string().uuid().nullable());
const dueDateSchema = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value))
  .pipe(z.string().date().nullable());
const taskCommentSchema = z
  .string()
  .trim()
  .min(1, "Comment cannot be empty.")
  .max(1200, "Comment must be 1,200 characters or fewer.");
const labelNameSchema = z
  .string()
  .trim()
  .min(1, "Label name is required.")
  .max(32, "Label name must be 32 characters or fewer.");
const labelColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid label color.");
const attachmentNameSchema = z
  .string()
  .trim()
  .min(1, "Attachment name is required.")
  .max(120, "Attachment name must be 120 characters or fewer.");
const attachmentUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid attachment URL.")
  .max(2000, "Attachment URL is too long.");
const timeMinutesSchema = z.coerce
  .number()
  .int()
  .min(1, "Track at least one minute.")
  .max(1440, "Track 24 hours or less at a time.");
const timeNoteSchema = z.string().trim().max(240, "Time note is too long.");
const templateNameSchema = z
  .string()
  .trim()
  .min(2, "Template name must be at least 2 characters.")
  .max(100, "Template name must be 100 characters or fewer.");
const assigneeFilterSchema = z
  .string()
  .trim()
  .transform((value) => {
    if (!value || value === ALL_ASSIGNEES_FILTER) {
      return undefined;
    }

    return value;
  })
  .pipe(z.union([z.literal(UNASSIGNED_FILTER), z.string().uuid()]).optional());

type AuthenticatedUser = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
};

function getField(formData: FormData, name: string) {
  return String(formData.get(name) || "").trim();
}

function projectRedirect(type: "success" | "error", message: string): never {
  redirect(`/projects?project${type === "success" ? "Success" : "Error"}=${encodeURIComponent(message)}`);
}

function projectDetailsRedirect(
  projectId: string,
  type: "success" | "error",
  message: string,
): never {
  redirect(`/projects/${projectId}?project${type === "success" ? "Success" : "Error"}=${encodeURIComponent(message)}`);
}

function projectDetailsUrl(
  projectId: string,
  type: "success" | "error",
  message: string,
  filters?: ProjectTaskFilters,
) {
  const params = new URLSearchParams({
    [`project${type === "success" ? "Success" : "Error"}`]: message,
  });

  if (filters?.status) {
    params.set("status", filters.status);
  }

  if (filters?.assigneeId) {
    params.set("assignee", filters.assigneeId);
  }

  return `/projects/${projectId}?${params.toString()}`;
}

function projectTaskRedirect(
  projectId: string,
  type: "success" | "error",
  message: string,
  filters?: ProjectTaskFilters,
): never {
  redirect(projectDetailsUrl(projectId, type, message, filters));
}

function toAuthenticatedUser(user: User): AuthenticatedUser | null {
  if (!user.email) {
    return null;
  }

  return {
    id: user.id,
    email: user.email.toLowerCase(),
    fullName:
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      null,
    avatarUrl:
      user.user_metadata?.avatar_url ||
      user.user_metadata?.picture ||
      null,
  };
}

const requireUser = cache(async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const authenticatedUser = toAuthenticatedUser(user);

  if (!authenticatedUser) {
    redirect("/login?message=Your session is missing an email address.");
  }

  await prisma.profile.upsert({
    where: { id: authenticatedUser.id },
    create: {
      id: authenticatedUser.id,
      email: authenticatedUser.email,
      fullName: authenticatedUser.fullName,
      avatarUrl: authenticatedUser.avatarUrl,
    },
    update: {
      email: authenticatedUser.email,
      fullName: authenticatedUser.fullName || undefined,
      avatarUrl: authenticatedUser.avatarUrl || undefined,
    },
  });

  return authenticatedUser;
});

async function getActiveWorkspaceIdForActionOrRedirect(
  action: "createProject" | "deleteProject",
) {
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    projectRedirect("error", "Create a workspace before adding projects.");
  }

  if (!canWorkspace(context.activeWorkspace.role, action)) {
    projectRedirect(
      "error",
      action === "deleteProject"
        ? "Only workspace owners and admins can delete projects."
        : "Only workspace owners, admins, and managers can create projects.",
    );
  }

  return context.activeWorkspace.id;
}

function getFiltersFromFormData(formData: FormData): ProjectTaskFilters {
  const status = taskStatusSchema.safeParse(getField(formData, "filterStatus"));
  const assignee = assigneeFilterSchema.safeParse(getField(formData, "filterAssignee"));

  return {
    status: status.success ? status.data : undefined,
    assigneeId: assignee.success ? assignee.data : undefined,
  };
}

function parseTaskFilters(input?: {
  status?: string;
  assigneeId?: string;
}): ProjectTaskFilters {
  const status = taskStatusSchema.safeParse(input?.status);
  const assignee = assigneeFilterSchema.safeParse(input?.assigneeId || "");

  return {
    status: status.success ? status.data : undefined,
    assigneeId: assignee.success ? assignee.data : undefined,
  };
}

const requireProjectMembership = cache(async function requireProjectMembership(projectId: string) {
  const user = await requireUser();
  const parsedProjectId = projectIdSchema.safeParse(projectId);

  if (!parsedProjectId.success) {
    return null;
  }

  const project = await prisma.project.findFirst({
    where: {
      id: parsedProjectId.data,
      archivedAt: null,
      workspace: {
        members: {
          some: { profileId: user.id },
        },
      },
    },
    include: {
      workspace: {
        include: {
          members: {
            include: { profile: true },
            orderBy: [{ role: "desc" }, { createdAt: "asc" }],
          },
        },
      },
    },
  });

  if (!project) {
    return null;
  }

  const currentMembership = project.workspace.members.find(
    (member) => member.profileId === user.id,
  );

  return {
    user,
    project,
    currentMembership,
    workspaceMembers: project.workspace.members,
    canCreateProject: canWorkspace(currentMembership?.role, "createProject"),
    canDeleteProject: canWorkspace(currentMembership?.role, "deleteProject"),
    canCreateTask: canWorkspace(currentMembership?.role, "createTask"),
    canAssignTask: canWorkspace(currentMembership?.role, "assignTask"),
    canReviewTask: currentMembership?.role === "owner",
    canUpdateOwnTask: canWorkspace(currentMembership?.role, "updateOwnTask"),
    canComment: canWorkspace(currentMembership?.role, "comment"),
    canViewProject: canWorkspace(currentMembership?.role, "viewProject"),
  };
});

async function validateWorkspaceAssignee(
  workspaceId: string,
  assigneeId: string | null,
) {
  if (!assigneeId) {
    return null;
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: assigneeId,
        workspaceId,
      },
    },
    select: { profileId: true },
  });

  return membership?.profileId ?? null;
}

async function notifyTaskAssignee(input: {
  workspaceId: string;
  assigneeId: string | null;
  title: string;
  body: string;
}) {
  if (!input.assigneeId) {
    return;
  }

  await prisma.notification.create({
    data: {
      workspaceId: input.workspaceId,
      recipientId: input.assigneeId,
      title: input.title,
      body: input.body,
    },
  });
}

function formatTaskDate(value: Date | null) {
  if (!value) {
    return "no due date";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

function formatTaskEnum(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function formatAssigneeName(
  assignee: { fullName: string | null; email: string } | null,
) {
  return assignee?.fullName || assignee?.email || "Unassigned";
}

function buildTaskUpdateSummary(input: {
  previous: {
    status: string;
    priority: string;
    dueDate: Date | null;
    assignee: { fullName: string | null; email: string } | null;
  };
  next: {
    status: string;
    priority: string;
    dueDate: Date | null;
    assignee: { fullName: string | null; email: string } | null;
  };
}) {
  const changes: string[] = [];

  if (input.previous.status !== input.next.status) {
    changes.push(
      `status from ${formatTaskEnum(input.previous.status)} to ${formatTaskEnum(input.next.status)}`,
    );
  }

  if (input.previous.priority !== input.next.priority) {
    changes.push(
      `priority from ${formatTaskEnum(input.previous.priority)} to ${formatTaskEnum(input.next.priority)}`,
    );
  }

  if (input.previous.dueDate?.toISOString() !== input.next.dueDate?.toISOString()) {
    changes.push(
      `due date from ${formatTaskDate(input.previous.dueDate)} to ${formatTaskDate(input.next.dueDate)}`,
    );
  }

  if (formatAssigneeName(input.previous.assignee) !== formatAssigneeName(input.next.assignee)) {
    changes.push(
      `assignee from ${formatAssigneeName(input.previous.assignee)} to ${formatAssigneeName(input.next.assignee)}`,
    );
  }

  return changes.length > 0
    ? `Updated ${changes.join(", ")}.`
    : "Reviewed task details.";
}

function getReviewStatusForRole(
  requestedStatus: TaskStatusValue,
  _canApproveDone: boolean,
): TaskStatusValue {
  return requestedStatus;
}

async function notifyWorkspaceOwnersForReview(input: {
  workspaceId: string;
  actorId: string;
  taskTitle: string;
  projectTitle: string;
}) {
  const owners = await prisma.workspaceMember.findMany({
    where: {
      workspaceId: input.workspaceId,
      role: "owner",
      NOT: { profileId: input.actorId },
    },
    select: { profileId: true },
  });

  if (owners.length === 0) {
    return;
  }

  await prisma.notification.createMany({
    data: owners.map((owner) => ({
      workspaceId: input.workspaceId,
      recipientId: owner.profileId,
      title: "Task ready for review",
      body: `"${input.taskTitle}" in "${input.projectTitle}" is ready for owner review.`,
    })),
  });
}

function summarizeProject(project: {
  id: string;
  title: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: { tasks: number };
}): ProjectSummary {
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    taskCount: project._count.tasks,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

async function findActiveProjectByTitle(
  workspaceId: string,
  title: string,
  ignoredProjectId?: string,
) {
  return prisma.project.findFirst({
    where: {
      workspaceId,
      archivedAt: null,
      title: {
        equals: title,
        mode: "insensitive",
      },
      ...(ignoredProjectId ? { NOT: { id: ignoredProjectId } } : {}),
    },
    select: { id: true },
  });
}

export async function listActiveWorkspaceProjects(): Promise<ProjectListState> {
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    return {
      projects: [],
      hasActiveWorkspace: false,
      canManageProjects: false,
      canDeleteProjects: false,
    };
  }

  const projects = await prisma.project.findMany({
    where: {
      workspaceId: context.activeWorkspace.id,
      archivedAt: null,
    },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    take: PROJECT_LIST_LIMIT,
  });

  return {
    projects: projects.map(summarizeProject),
    hasActiveWorkspace: true,
    canManageProjects: canWorkspace(context.activeWorkspace.role, "createProject"),
    canDeleteProjects: canWorkspace(context.activeWorkspace.role, "deleteProject"),
  };
}

export async function getProjectDetails(
  projectId: string,
  filters?: {
    status?: string;
    assigneeId?: string;
  },
): Promise<ProjectDetails | null> {
  const projectMembership = await requireProjectMembership(projectId);

  if (!projectMembership) {
    return null;
  }

  if (!projectMembership.canViewProject) {
    return null;
  }

  const taskFilters = parseTaskFilters(filters);
  const project = await prisma.project.findUnique({
    where: { id: projectMembership.project.id },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      tasks: {
        include: {
          assignee: true,
          comments: {
            include: { author: true },
            orderBy: { createdAt: "desc" },
            take: PROJECT_TASK_COMMENT_LIMIT,
          },
          activities: {
            include: {
              actor: true,
              task: {
                select: {
                  id: true,
                  title: true,
                },
              },
            },
            orderBy: { createdAt: "desc" },
            take: PROJECT_TASK_ACTIVITY_LIMIT,
          },
          attachments: {
            orderBy: { createdAt: "desc" },
            take: PROJECT_TASK_ATTACHMENTS_LIMIT,
          },
          labelAssignments: {
            include: { label: true },
            orderBy: { createdAt: "asc" },
          },
          timeEntries: {
            include: { author: true },
            orderBy: { createdAt: "desc" },
            take: PROJECT_TASK_TIMEENTRIES_LIMIT,
          },
          _count: {
            select: { comments: true },
          },
        },
        where: {
          ...(taskFilters.status ? { status: taskFilters.status } : {}),
          ...(taskFilters.assigneeId === UNASSIGNED_FILTER
            ? { assigneeId: null }
            : taskFilters.assigneeId
              ? { assigneeId: taskFilters.assigneeId }
              : {}),
        },
        orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
        take: PROJECT_TASK_DETAILS_LIMIT,
      },
      _count: {
        select: { tasks: true },
      },
    },
  });

  if (!project) {
    return null;
  }

  return {
    ...summarizeProject(project),
    canManageProject: projectMembership.canDeleteProject,
    canManageTasks: projectMembership.canUpdateOwnTask,
    canCreateTasks: projectMembership.canCreateTask,
    canAssignTasks: projectMembership.canAssignTask,
    canReviewTasks: projectMembership.canReviewTask,
    canComment: projectMembership.canComment,
    canManageLabels: projectMembership.canAssignTask,
    canCreateTemplates: projectMembership.canCreateProject,
    requiresOwnerReview: !projectMembership.canReviewTask,
    taskFilters,
    currentUserId: projectMembership.user.id,
    workspace: {
      id: project.workspace.id,
      name: project.workspace.name,
      slug: project.workspace.slug,
    },
    members: projectMembership.workspaceMembers.map((member) => ({
      id: member.profile.id,
      email: member.profile.email,
      fullName: member.profile.fullName,
      avatarUrl: member.profile.avatarUrl,
    })),
    labels: await prisma.taskLabel.findMany({
      where: { workspaceId: project.workspace.id },
      orderBy: { name: "asc" },
    }),
    tasks: project.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.toISOString() ?? null,
      updatedAt: task.updatedAt.toISOString(),
      assignee: task.assignee
        ? {
            id: task.assignee.id,
            email: task.assignee.email,
            fullName: task.assignee.fullName,
            avatarUrl: task.assignee.avatarUrl,
          }
        : null,
      commentCount: task._count.comments,
      totalMinutes: task.timeEntries.reduce((total, entry) => total + entry.minutes, 0),
      canUpdate:
        projectMembership.canUpdateOwnTask &&
        task.assigneeId === projectMembership.user.id,
      attachments: task.attachments.map((attachment) => ({
        id: attachment.id,
        name: attachment.name,
        url: attachment.url,
        createdAt: attachment.createdAt.toISOString(),
      })),
      labels: task.labelAssignments.map((assignment) => ({
        id: assignment.label.id,
        name: assignment.label.name,
        color: assignment.label.color,
      })),
      timeEntries: task.timeEntries.map((entry) => ({
        id: entry.id,
        minutes: entry.minutes,
        note: entry.note,
        createdAt: entry.createdAt.toISOString(),
        author: {
          id: entry.author.id,
          email: entry.author.email,
          fullName: entry.author.fullName,
        },
      })),
      comments: task.comments.map((comment) => ({
        id: comment.id,
        content: comment.content,
        createdAt: comment.createdAt.toISOString(),
        author: {
          id: comment.author.id,
          email: comment.author.email,
          fullName: comment.author.fullName,
          avatarUrl: comment.author.avatarUrl,
        },
      })),
      activities: task.activities.map((activity) => ({
        id: activity.id,
        action: activity.action,
        summary: activity.summary,
        createdAt: activity.createdAt.toISOString(),
        task: {
          id: activity.task.id,
          title: activity.task.title,
        },
        actor: {
          id: activity.actor.id,
          email: activity.actor.email,
          fullName: activity.actor.fullName,
          avatarUrl: activity.actor.avatarUrl,
        },
      })),
    })),
    recentActivity: await prisma.taskActivity.findMany({
      where: {
        task: {
          projectId: project.id,
        },
      },
      include: {
        actor: true,
        task: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: PROJECT_RECENT_ACTIVITY_LIMIT,
    }).then((activities) =>
      activities.map((activity) => ({
        id: activity.id,
        action: activity.action,
        summary: activity.summary,
        createdAt: activity.createdAt.toISOString(),
        task: {
          id: activity.task.id,
          title: activity.task.title,
        },
        actor: {
          id: activity.actor.id,
          email: activity.actor.email,
          fullName: activity.actor.fullName,
          avatarUrl: activity.actor.avatarUrl,
        },
      })),
    ),
  };
}

export async function createProject(formData: FormData) {
  const workspaceId = await getActiveWorkspaceIdForActionOrRedirect("createProject");
  const title = projectTitleSchema.safeParse(getField(formData, "title"));
  const description = projectDescriptionSchema.safeParse(
    getField(formData, "description"),
  );

  if (!title.success) {
    projectRedirect("error", title.error.issues[0]?.message || "Enter a valid project name.");
  }

  if (!description.success) {
    projectRedirect(
      "error",
      description.error.issues[0]?.message || "Enter a shorter project description.",
    );
  }

  const duplicateProject = await findActiveProjectByTitle(workspaceId, title.data);

  if (duplicateProject) {
    projectRedirect("error", "A project with that name already exists in this workspace.");
  }

  const project = await prisma.project.create({
    data: {
      title: title.data,
      description: description.data || null,
      workspaceId,
    },
  });

  revalidatePath("/", "layout");
  projectDetailsRedirect(project.id, "success", `${project.title} has been created.`);
}

export async function updateProject(formData: FormData) {
  const workspaceId = await getActiveWorkspaceIdForActionOrRedirect("createProject");
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const title = projectTitleSchema.safeParse(getField(formData, "title"));
  const description = projectDescriptionSchema.safeParse(
    getField(formData, "description"),
  );

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project.");
  }

  if (!title.success) {
    projectDetailsRedirect(
      projectId.data,
      "error",
      title.error.issues[0]?.message || "Enter a valid project name.",
    );
  }

  if (!description.success) {
    projectDetailsRedirect(
      projectId.data,
      "error",
      description.error.issues[0]?.message || "Enter a shorter project description.",
    );
  }

  const duplicateProject = await findActiveProjectByTitle(
    workspaceId,
    title.data,
    projectId.data,
  );

  if (duplicateProject) {
    projectDetailsRedirect(
      projectId.data,
      "error",
      "A project with that name already exists in this workspace.",
    );
  }

  const updated = await prisma.project.updateMany({
    where: {
      id: projectId.data,
      workspaceId,
      archivedAt: null,
    },
    data: {
      title: title.data,
      description: description.data || null,
    },
  });

  if (updated.count === 0) {
    projectRedirect("error", "Project not found in the active workspace.");
  }

  revalidatePath("/", "layout");
  projectDetailsRedirect(projectId.data, "success", "Project updated.");
}

export async function archiveProject(formData: FormData) {
  const workspaceId = await getActiveWorkspaceIdForActionOrRedirect("deleteProject");
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project.");
  }

  const archived = await prisma.project.updateMany({
    where: {
      id: projectId.data,
      workspaceId,
      archivedAt: null,
    },
    data: {
      archivedAt: new Date(),
    },
  });

  if (archived.count === 0) {
    projectRedirect("error", "Project not found in the active workspace.");
  }

  revalidatePath("/", "layout");
  projectRedirect("success", "Project archived.");
}

export async function createTask(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before adding tasks.");
  }

  const filters = getFiltersFromFormData(formData);
  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership) {
    projectRedirect("error", "Project not found in your workspace access.");
  }

  if (!projectMembership.canCreateTask) {
    projectTaskRedirect(projectId.data, "error", "Your role cannot create tasks.", filters);
  }

  const title = taskTitleSchema.safeParse(getField(formData, "title"));
  const description = taskDescriptionSchema.safeParse(getField(formData, "description"));
  const status = taskStatusSchema.safeParse(getField(formData, "status") || "TODO");
  const priority = taskPrioritySchema.safeParse(getField(formData, "priority") || "MEDIUM");
  const dueDate = dueDateSchema.safeParse(getField(formData, "dueDate"));
  const assigneeId = optionalAssigneeSchema.safeParse(getField(formData, "assigneeId"));

  if (!title.success) {
    projectTaskRedirect(projectId.data, "error", title.error.issues[0]?.message || "Enter a valid task title.", filters);
  }

  if (!description.success) {
    projectTaskRedirect(projectId.data, "error", description.error.issues[0]?.message || "Enter a shorter task description.", filters);
  }

  if (!status.success || !priority.success || !dueDate.success || !assigneeId.success) {
    projectTaskRedirect(projectId.data, "error", "Choose valid task status, priority, due date, and assignee.", filters);
  }

  const validAssigneeId = await validateWorkspaceAssignee(
    projectMembership.project.workspaceId,
    assigneeId.data,
  );

  if (assigneeId.data && !validAssigneeId) {
    projectTaskRedirect(projectId.data, "error", "Assignee must be a member of this workspace.", filters);
  }

  if (assigneeId.data && !projectMembership.canAssignTask) {
    projectTaskRedirect(projectId.data, "error", "Your role cannot assign tasks.", filters);
  }

  const effectiveAssigneeId = projectMembership.canAssignTask
    ? validAssigneeId
    : projectMembership.user.id;

  await prisma.$transaction(async (tx) => {
    const task = await tx.task.create({
      data: {
        title: title.data,
        description: description.data || null,
        status: status.data,
        priority: priority.data,
        dueDate: dueDate.data ? new Date(`${dueDate.data}T12:00:00.000Z`) : null,
        projectId: projectMembership.project.id,
        assigneeId: effectiveAssigneeId,
      },
    });

    await tx.taskActivity.create({
      data: {
        action: "TASK_CREATED",
        summary: `Created task "${task.title}".`,
        taskId: task.id,
        actorId: projectMembership.user.id,
      },
    });

    if (effectiveAssigneeId && effectiveAssigneeId !== projectMembership.user.id) {
      await tx.notification.create({
        data: {
          workspaceId: projectMembership.project.workspaceId,
          recipientId: effectiveAssigneeId,
          title: "New task assigned",
          body: `${projectMembership.user.fullName || projectMembership.user.email} assigned "${task.title}" to you.`,
        },
      });
    }
  });

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Task created.", filters);
}

export async function updateTask(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const taskId = taskIdSchema.safeParse(getField(formData, "taskId"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before updating tasks.");
  }

  const filters = getFiltersFromFormData(formData);

  if (!taskId.success) {
    projectTaskRedirect(projectId.data, "error", "Choose a valid task.", filters);
  }

  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership) {
    projectRedirect("error", "Project not found in your workspace access.");
  }

  const status = taskStatusSchema.safeParse(getField(formData, "status"));
  const priority = taskPrioritySchema.safeParse(getField(formData, "priority"));
  const dueDate = dueDateSchema.safeParse(getField(formData, "dueDate"));
  const assigneeId = optionalAssigneeSchema.safeParse(getField(formData, "assigneeId"));

  if (!status.success || !priority.success || !dueDate.success || !assigneeId.success) {
    projectTaskRedirect(projectId.data, "error", "Choose valid task status, priority, due date, and assignee.", filters);
  }

  const validAssigneeId = await validateWorkspaceAssignee(
    projectMembership.project.workspaceId,
    assigneeId.data,
  );

  if (assigneeId.data && !validAssigneeId) {
    projectTaskRedirect(projectId.data, "error", "Assignee must be a member of this workspace.", filters);
  }

  const nextDueDate = dueDate.data ? new Date(`${dueDate.data}T12:00:00.000Z`) : null;
  const nextStatus = getReviewStatusForRole(
    status.data,
    projectMembership.canReviewTask,
  );

  const updated = await prisma.$transaction(async (tx) => {
    const existingTask = await tx.task.findFirst({
      where: {
        id: taskId.data,
        projectId: projectMembership.project.id,
        project: {
          archivedAt: null,
          workspace: {
            members: {
              some: { profileId: projectMembership.user.id },
            },
          },
        },
      },
      include: { assignee: true },
    });

    if (!existingTask) {
      return null;
    }

    const isOwnTask = existingTask.assigneeId === projectMembership.user.id;
    const isChangingAssignee = existingTask.assigneeId !== validAssigneeId;

    if (isChangingAssignee && !projectMembership.canAssignTask) {
      return "forbidden-assign" as const;
    }

    if (
      !projectMembership.canUpdateOwnTask &&
      !isChangingAssignee &&
      !projectMembership.canReviewTask
    ) {
      return "forbidden-update" as const;
    }

    if (!isOwnTask && !isChangingAssignee && !projectMembership.canReviewTask) {
      return "forbidden-update" as const;
    }

    if (!isOwnTask && isChangingAssignee && !projectMembership.canReviewTask) {
      const onlyAssignmentChanged =
        existingTask.status === nextStatus &&
        existingTask.priority === priority.data &&
        existingTask.dueDate?.toISOString() === nextDueDate?.toISOString();

      if (!onlyAssignmentChanged) {
        return "forbidden-update" as const;
      }
    }

    const updatedTask = await tx.task.update({
      where: { id: existingTask.id },
      data: {
        status: nextStatus,
        priority: priority.data,
        dueDate: nextDueDate,
        assigneeId: validAssigneeId,
      },
      include: { assignee: true },
    });

    await tx.taskActivity.create({
      data: {
        action: "TASK_UPDATED",
        summary: buildTaskUpdateSummary({
          previous: {
            status: existingTask.status,
            priority: existingTask.priority,
            dueDate: existingTask.dueDate,
            assignee: existingTask.assignee,
          },
          next: {
            status: updatedTask.status,
            priority: updatedTask.priority,
            dueDate: updatedTask.dueDate,
            assignee: updatedTask.assignee,
          },
        }),
        taskId: updatedTask.id,
        actorId: projectMembership.user.id,
      },
    });

    if (validAssigneeId && existingTask.assigneeId !== validAssigneeId) {
      await tx.notification.create({
        data: {
          workspaceId: projectMembership.project.workspaceId,
          recipientId: validAssigneeId,
          title: "Task assigned to you",
          body: `"${updatedTask.title}" was assigned to you.`,
        },
      });
    }

    if (status.data === "DONE" && !projectMembership.canReviewTask && existingTask.status !== "DONE") {
      await tx.taskActivity.create({
        data: {
          action: "TASK_UPDATED",
          summary: `Marked "${updatedTask.title}" done (owner review requested).`,
          taskId: updatedTask.id,
          actorId: projectMembership.user.id,
        },
      });
    }

    return updatedTask;
  });

  if (!updated) {
    projectTaskRedirect(projectId.data, "error", "Task not found in this project.", filters);
  }

  if (updated === "forbidden-assign") {
    projectTaskRedirect(projectId.data, "error", "Your role cannot assign tasks.", filters);
  }

  if (updated === "forbidden-update") {
    projectTaskRedirect(projectId.data, "error", "You can only update tasks assigned to you.", filters);
  }

  if (status.data === "DONE" && !projectMembership.canReviewTask) {
    await notifyWorkspaceOwnersForReview({
      workspaceId: projectMembership.project.workspaceId,
      actorId: projectMembership.user.id,
      taskTitle: updated.title,
      projectTitle: projectMembership.project.title,
    });
  }

  revalidatePath("/", "layout");
  projectTaskRedirect(
    projectId.data,
    "success",
    status.data === "DONE" && !projectMembership.canReviewTask
      ? "Task submitted for owner review."
      : updated.status === "DONE"
        ? "Task approved as done."
        : "Task updated.",
    filters,
  );
}

export async function addTaskComment(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const taskId = taskIdSchema.safeParse(getField(formData, "taskId"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before commenting.");
  }

  const filters = getFiltersFromFormData(formData);

  if (!taskId.success) {
    projectTaskRedirect(projectId.data, "error", "Choose a valid task.", filters);
  }

  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership) {
    projectRedirect("error", "Project not found in your workspace access.");
  }

  const content = taskCommentSchema.safeParse(getField(formData, "content"));

  if (!content.success) {
    projectTaskRedirect(
      projectId.data,
      "error",
      content.error.issues[0]?.message || "Enter a valid comment.",
      filters,
    );
  }

  const task = await prisma.task.findFirst({
    where: {
      id: taskId.data,
      projectId: projectMembership.project.id,
      project: {
        archivedAt: null,
        workspace: {
          members: {
            some: { profileId: projectMembership.user.id },
          },
        },
      },
    },
    select: { id: true, title: true },
  });

  if (!task) {
    projectTaskRedirect(projectId.data, "error", "Task not found in this project.", filters);
  }

  await prisma.$transaction([
    prisma.taskComment.create({
      data: {
        content: content.data,
        taskId: task.id,
        authorId: projectMembership.user.id,
      },
    }),
    prisma.taskActivity.create({
      data: {
        action: "COMMENT_ADDED",
        summary: `Commented on "${task.title}".`,
        taskId: task.id,
        actorId: projectMembership.user.id,
      },
    }),
  ]);

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Comment added.", filters);
}

export async function moveTaskStatus(input: {
  projectId: string;
  taskId: string;
  status: string;
}) {
  const projectId = projectIdSchema.safeParse(input.projectId);
  const taskId = taskIdSchema.safeParse(input.taskId);
  const status = taskStatusSchema.safeParse(input.status);

  if (!projectId.success || !taskId.success || !status.success) {
    return { ok: false, message: "Choose a valid task and status." };
  }

  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership) {
    return { ok: false, message: "Project not found in your workspace access." };
  }

  const task = await prisma.task.findFirst({
    where: {
      id: taskId.data,
      projectId: projectMembership.project.id,
    },
    select: { id: true, title: true, status: true, assigneeId: true },
  });

  if (!task) {
    return { ok: false, message: "Task not found in this project." };
  }

  if (
    !projectMembership.canReviewTask &&
    (!projectMembership.canUpdateOwnTask || task.assigneeId !== projectMembership.user.id)
  ) {
    return { ok: false, message: "You can only move tasks assigned to you." };
  }

  const nextStatus = getReviewStatusForRole(status.data, projectMembership.canReviewTask);

  if (task.status === nextStatus) {
    return { ok: true, message: "Task already in that lane." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.update({
      where: { id: task.id },
      data: { status: nextStatus },
    });

    await tx.taskActivity.create({
      data: {
        action: "TASK_UPDATED",
        summary: `Moved "${task.title}" from ${formatTaskEnum(task.status)} to ${formatTaskEnum(nextStatus)}.`,
        taskId: task.id,
        actorId: projectMembership.user.id,
      },
    });

    if (status.data === "DONE" && !projectMembership.canReviewTask && task.status !== "DONE") {
      await tx.taskActivity.create({
        data: {
          action: "TASK_UPDATED",
          summary: `Marked "${task.title}" done (owner review requested).`,
          taskId: task.id,
          actorId: projectMembership.user.id,
        },
      });
    }
  });

  if (status.data === "DONE" && !projectMembership.canReviewTask) {
    await notifyWorkspaceOwnersForReview({
      workspaceId: projectMembership.project.workspaceId,
      actorId: projectMembership.user.id,
      taskTitle: task.title,
      projectTitle: projectMembership.project.title,
    });
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    message:
      status.data === "DONE" && !projectMembership.canReviewTask
        ? "Task submitted for owner review."
        : nextStatus === "DONE"
          ? "Task approved as done."
          : "Task moved.",
  };
}

export async function createTaskLabel(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const name = labelNameSchema.safeParse(getField(formData, "name"));
  const color = labelColorSchema.safeParse(getField(formData, "color") || "#ffd54b");

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before adding labels.");
  }

  const filters = getFiltersFromFormData(formData);
  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership) {
    projectRedirect("error", "Project not found in your workspace access.");
  }

  if (!projectMembership.canAssignTask) {
    projectTaskRedirect(projectId.data, "error", "Your role cannot manage labels.", filters);
  }

  if (!name.success || !color.success) {
    projectTaskRedirect(projectId.data, "error", "Enter a valid label name and color.", filters);
  }

  await prisma.taskLabel.upsert({
    where: {
      workspaceId_name: {
        workspaceId: projectMembership.project.workspaceId,
        name: name.data,
      },
    },
    create: {
      workspaceId: projectMembership.project.workspaceId,
      name: name.data,
      color: color.data,
    },
    update: { color: color.data },
  });

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Label saved.", filters);
}

export async function assignTaskLabel(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const taskId = taskIdSchema.safeParse(getField(formData, "taskId"));
  const labelId = z.string().uuid().safeParse(getField(formData, "labelId"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before updating labels.");
  }

  const filters = getFiltersFromFormData(formData);
  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership || !taskId.success || !labelId.success) {
    projectTaskRedirect(projectId.data, "error", "Choose a valid task and label.", filters);
  }

  if (!projectMembership.canAssignTask) {
    projectTaskRedirect(projectId.data, "error", "Your role cannot assign labels.", filters);
  }

  const label = await prisma.taskLabel.findFirst({
    where: {
      id: labelId.data,
      workspaceId: projectMembership.project.workspaceId,
    },
  });

  const task = await prisma.task.findFirst({
    where: {
      id: taskId.data,
      projectId: projectMembership.project.id,
    },
    select: { id: true, title: true, assigneeId: true },
  });

  if (!label || !task) {
    projectTaskRedirect(projectId.data, "error", "Task or label not found.", filters);
  }

  await prisma.$transaction([
    prisma.taskLabelAssignment.upsert({
      where: {
        taskId_labelId: {
          taskId: task.id,
          labelId: label.id,
        },
      },
      create: {
        taskId: task.id,
        labelId: label.id,
      },
      update: {},
    }),
    prisma.taskActivity.create({
      data: {
        action: "LABEL_UPDATED",
        summary: `Added label "${label.name}" to "${task.title}".`,
        taskId: task.id,
        actorId: projectMembership.user.id,
      },
    }),
  ]);

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Label added to task.", filters);
}

export async function addTaskAttachment(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const taskId = taskIdSchema.safeParse(getField(formData, "taskId"));
  const name = attachmentNameSchema.safeParse(getField(formData, "name"));
  const url = attachmentUrlSchema.safeParse(getField(formData, "url"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before adding attachments.");
  }

  const filters = getFiltersFromFormData(formData);
  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership || !taskId.success || !name.success || !url.success) {
    projectTaskRedirect(projectId.data, "error", "Enter a valid task attachment.", filters);
  }

  const task = await prisma.task.findFirst({
    where: { id: taskId.data, projectId: projectMembership.project.id },
    select: { id: true, title: true, assigneeId: true },
  });

  if (!task) {
    projectTaskRedirect(projectId.data, "error", "Task not found in this project.", filters);
  }

  if (!projectMembership.canUpdateOwnTask || task.assigneeId !== projectMembership.user.id) {
    projectTaskRedirect(projectId.data, "error", "You can only add attachments to tasks assigned to you.", filters);
  }

  await prisma.$transaction([
    prisma.taskAttachment.create({
      data: {
        name: name.data,
        url: url.data,
        taskId: task.id,
      },
    }),
    prisma.taskActivity.create({
      data: {
        action: "ATTACHMENT_ADDED",
        summary: `Added attachment "${name.data}" to "${task.title}".`,
        taskId: task.id,
        actorId: projectMembership.user.id,
      },
    }),
  ]);

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Attachment added.", filters);
}

export async function addTaskTimeEntry(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const taskId = taskIdSchema.safeParse(getField(formData, "taskId"));
  const minutes = timeMinutesSchema.safeParse(getField(formData, "minutes"));
  const note = timeNoteSchema.safeParse(getField(formData, "note"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before tracking time.");
  }

  const filters = getFiltersFromFormData(formData);
  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership || !taskId.success || !minutes.success || !note.success) {
    projectTaskRedirect(projectId.data, "error", "Enter a valid time entry.", filters);
  }

  const task = await prisma.task.findFirst({
    where: { id: taskId.data, projectId: projectMembership.project.id },
    select: { id: true, title: true, assigneeId: true },
  });

  if (!task) {
    projectTaskRedirect(projectId.data, "error", "Task not found in this project.", filters);
  }

  if (!projectMembership.canUpdateOwnTask || task.assigneeId !== projectMembership.user.id) {
    projectTaskRedirect(projectId.data, "error", "You can only track time on tasks assigned to you.", filters);
  }

  await prisma.$transaction([
    prisma.taskTimeEntry.create({
      data: {
        minutes: minutes.data,
        note: note.data || null,
        taskId: task.id,
        authorId: projectMembership.user.id,
      },
    }),
    prisma.taskActivity.create({
      data: {
        action: "TIME_TRACKED",
        summary: `Tracked ${minutes.data} minutes on "${task.title}".`,
        taskId: task.id,
        actorId: projectMembership.user.id,
      },
    }),
  ]);

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Time tracked.", filters);
}

export async function createProjectTemplate(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const name = templateNameSchema.safeParse(getField(formData, "name"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before creating templates.");
  }

  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership || !name.success) {
    projectTaskRedirect(projectId.data, "error", "Enter a valid template name.");
  }

  if (!projectMembership.canCreateProject) {
    projectTaskRedirect(projectId.data, "error", "Your role cannot create project templates.");
  }

  const taskTitles = await prisma.task.findMany({
    where: { projectId: projectMembership.project.id },
    orderBy: { createdAt: "asc" },
    select: { title: true },
  });

  await prisma.projectTemplate.create({
    data: {
      name: name.data,
      description: `Template created from ${projectMembership.project.title}.`,
      workspaceId: projectMembership.project.workspaceId,
      sourceProjectId: projectMembership.project.id,
      taskTitles: taskTitles.map((task) => task.title),
    },
  });

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Project template saved.");
}

export async function summarizeTaskWithAi(formData: FormData) {
  const projectId = projectIdSchema.safeParse(getField(formData, "projectId"));
  const taskId = taskIdSchema.safeParse(getField(formData, "taskId"));

  if (!projectId.success) {
    projectRedirect("error", "Choose a valid project before summarizing.");
  }

  const filters = getFiltersFromFormData(formData);
  const projectMembership = await requireProjectMembership(projectId.data);

  if (!projectMembership || !taskId.success) {
    projectTaskRedirect(projectId.data, "error", "Choose a valid task to summarize.", filters);
  }

  const task = await prisma.task.findFirst({
    where: { id: taskId.data, projectId: projectMembership.project.id },
    include: {
      assignee: true,
      comments: {
        include: { author: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      },
      activities: {
        orderBy: { createdAt: "desc" },
        take: 8,
      },
    },
  });

  if (!task) {
    projectTaskRedirect(projectId.data, "error", "Task not found in this project.", filters);
  }

  if (!projectMembership.canUpdateOwnTask || task.assigneeId !== projectMembership.user.id) {
    projectTaskRedirect(projectId.data, "error", "You can only summarize tasks assigned to you.", filters);
  }

  let summary = `${task.title}: ${task.description || "No description."} Status ${formatTaskEnum(task.status)}, priority ${formatTaskEnum(task.priority)}.`;

  if (process.env.OPENAI_API_KEY) {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_TASK_SUMMARY_MODEL || "gpt-5.2",
        input: [
          {
            role: "user",
            content: `Summarize this task for a project manager in 3 concise bullets. Include blockers and next action if inferable.\n\nTitle: ${task.title}\nDescription: ${task.description || "None"}\nStatus: ${task.status}\nPriority: ${task.priority}\nAssignee: ${formatAssigneeName(task.assignee)}\nComments: ${task.comments.map((comment) => `${comment.author.fullName || comment.author.email}: ${comment.content}`).join("\n")}\nRecent activity: ${task.activities.map((activity) => activity.summary).join("\n")}`,
          },
        ],
      }),
    });

    if (response.ok) {
      const data = await response.json() as { output_text?: string };
      summary = data.output_text?.slice(0, 1200) || summary;
    }
  }

  await prisma.taskActivity.create({
    data: {
      action: "SUMMARY_GENERATED",
      summary,
      taskId: task.id,
      actorId: projectMembership.user.id,
    },
  });

  revalidatePath("/", "layout");
  projectTaskRedirect(projectId.data, "success", "Task summary generated.", filters);
}
