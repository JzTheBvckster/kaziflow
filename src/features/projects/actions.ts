"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { z } from "zod";

import { prisma } from "@/src/lib/prisma";
import { createClient } from "@/src/lib/supabase/server";
import { getWorkspaceContext } from "@/src/features/workspaces/actions";
import type {
  ProjectDetails,
  ProjectListState,
  ProjectSummary,
} from "@/src/features/projects/types";

const PROJECT_MANAGER_ROLE = "owner";
const PROJECT_LIST_LIMIT = 100;
const PROJECT_TASK_DETAILS_LIMIT = 50;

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

async function requireUser() {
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
}

async function getActiveWorkspaceOwnerIdOrRedirect() {
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    projectRedirect("error", "Create a workspace before adding projects.");
  }

  if (context.activeWorkspace.role !== PROJECT_MANAGER_ROLE) {
    projectRedirect("error", "Only workspace owners can manage projects.");
  }

  return context.activeWorkspace.id;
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
    canManageProjects: context.activeWorkspace.role === PROJECT_MANAGER_ROLE,
  };
}

export async function getProjectDetails(projectId: string): Promise<ProjectDetails | null> {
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
            select: {
              profileId: true,
              role: true,
            },
          },
        },
      },
      tasks: {
        include: { assignee: true },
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
    canManageProject: project.workspace.members.some(
      (member) => member.profileId === user.id && member.role === PROJECT_MANAGER_ROLE,
    ),
    workspace: {
      id: project.workspace.id,
      name: project.workspace.name,
      slug: project.workspace.slug,
    },
    tasks: project.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.toISOString() ?? null,
      assignee: task.assignee
        ? {
            id: task.assignee.id,
            email: task.assignee.email,
            fullName: task.assignee.fullName,
            avatarUrl: task.assignee.avatarUrl,
          }
        : null,
    })),
  };
}

export async function createProject(formData: FormData) {
  const workspaceId = await getActiveWorkspaceOwnerIdOrRedirect();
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
  const workspaceId = await getActiveWorkspaceOwnerIdOrRedirect();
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
  const workspaceId = await getActiveWorkspaceOwnerIdOrRedirect();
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
