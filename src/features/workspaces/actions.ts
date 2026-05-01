"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { z } from "zod";

import { prisma } from "@/src/lib/prisma";
import { createClient } from "@/src/lib/supabase/server";
import { canWorkspace } from "@/src/features/workspaces/permissions";
import type {
  NotificationSummary,
  WorkspaceContext,
  WorkspaceInviteSummary,
  WorkspaceInviteCandidate,
  WorkspaceMemberSummary,
  WorkspaceMemberWorkload,
  WorkspaceTemplateSummary,
  WorkspaceSummary,
} from "@/src/features/workspaces/types";

const ACTIVE_WORKSPACE_COOKIE = "kaziflow_active_workspace";
const WORKSPACE_OWNER_ROLE = "owner";
const WORKSPACE_MEMBER_ROLE = "member";
const assignableWorkspaceRoleSchema = z.enum(["admin", "manager", "member", "viewer"]);

const workspaceNameSchema = z
  .string()
  .trim()
  .min(2, "Workspace name must be at least 2 characters.")
  .max(80, "Workspace name must be 80 characters or fewer.");

const workspaceIdSchema = z.string().uuid("Choose a valid workspace.");

const memberEmailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254, "Email address is too long.")
  .transform((email) => email.toLowerCase());
const inviteEmailSchema = memberEmailSchema;
const notificationIdSchema = z.string().uuid("Choose a valid notification.");
const inviteIdSchema = z.string().uuid("Choose a valid invite.");
const announcementTitleSchema = z
  .string()
  .trim()
  .min(2, "Announcement title must be at least 2 characters.")
  .max(100, "Announcement title must be 100 characters or fewer.");
const announcementBodySchema = z
  .string()
  .trim()
  .min(2, "Announcement message must be at least 2 characters.")
  .max(600, "Announcement message must be 600 characters or fewer.");
const redirectPathSchema = z
  .string()
  .trim()
  .regex(/^\/[a-z0-9\-_/]*$/i)
  .default("/settings");

type AuthenticatedUser = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
};

function getField(formData: FormData, name: string) {
  return String(formData.get(name) || "").trim();
}

function workspaceRedirect(
  path: string,
  type: "success" | "error",
  message: string,
): never {
  redirect(`${path}?workspace${type === "success" ? "Success" : "Error"}=${encodeURIComponent(message)}`);
}

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  };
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

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "workspace";
}

async function createUniqueSlug(name: string) {
  const baseSlug = slugify(name);

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const slug = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`;
    const existing = await prisma.workspace.findUnique({ where: { slug } });

    if (!existing) {
      return slug;
    }
  }

  return `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
}

function summarizeWorkspace(member: {
  role: string;
  workspace: {
    id: string;
    name: string;
    slug: string;
    _count: { members: number };
  };
}): WorkspaceSummary {
  return {
    id: member.workspace.id,
    name: member.workspace.name,
    slug: member.workspace.slug,
    role: member.role,
    memberCount: member.workspace._count.members,
  };
}

export const getWorkspaceContext = cache(async function getWorkspaceContext(): Promise<WorkspaceContext> {
  const user = await requireUser();
  const memberships = await prisma.workspaceMember.findMany({
    where: { profileId: user.id },
    include: {
      workspace: {
        include: {
          _count: {
            select: { members: true },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const workspaces = memberships.map(summarizeWorkspace);
  const activeWorkspaceId = (await cookies()).get(ACTIVE_WORKSPACE_COOKIE)?.value;
  const activeWorkspace =
    workspaces.find((workspace) => workspace.id === activeWorkspaceId) ??
    workspaces[0] ??
    null;

  return { activeWorkspace, workspaces };
});

export async function getActiveWorkspaceMembers(): Promise<WorkspaceMemberSummary[]> {
  const user = await requireUser();
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    return [];
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: context.activeWorkspace.id,
      },
    },
  });

  if (!membership) {
    return [];
  }

  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: context.activeWorkspace.id },
    include: { profile: true },
    orderBy: [{ role: "desc" }, { createdAt: "asc" }],
  });

  return members.map((member) => ({
    id: member.id,
    role: member.role,
    joinedAt: member.createdAt.toISOString(),
    profile: {
      id: member.profile.id,
      email: member.profile.email,
      fullName: member.profile.fullName,
      avatarUrl: member.profile.avatarUrl,
    },
  }));
}

export async function getActiveWorkspaceInvites(): Promise<WorkspaceInviteSummary[]> {
  const user = await requireUser();
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    return [];
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: context.activeWorkspace.id,
      },
    },
  });

  if (!membership) {
    return [];
  }

  const invites = await prisma.workspaceInvite.findMany({
    where: { workspaceId: context.activeWorkspace.id },
    include: { invitedBy: true },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return invites.map((invite) => ({
    id: invite.id,
    email: invite.email,
    status: invite.status,
    role: invite.role,
    createdAt: invite.createdAt.toISOString(),
    invitedBy: {
      email: invite.invitedBy.email,
      fullName: invite.invitedBy.fullName,
    },
  }));
}

export async function getActiveWorkspaceNotifications(): Promise<NotificationSummary[]> {
  const user = await requireUser();

  const notifications = await prisma.notification.findMany({
    where: {
      recipientId: user.id,
    },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 40,
  });

  const inviteIds = notifications
    .map((notification) => notification.inviteId)
    .filter((inviteId): inviteId is string => Boolean(inviteId));
  const inviteMap = new Map(
    (
      await prisma.workspaceInvite.findMany({
        where: { id: { in: inviteIds } },
        include: {
          invitedBy: {
            select: {
              email: true,
              fullName: true,
            },
          },
        },
      })
    ).map((invite) => [invite.id, invite]),
  );

  return notifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    body: notification.body,
    readAt: notification.readAt?.toISOString() ?? null,
    createdAt: notification.createdAt.toISOString(),
    workspace: {
      id: notification.workspace.id,
      name: notification.workspace.name,
    },
    invite: notification.inviteId && inviteMap.has(notification.inviteId)
      ? {
          id: inviteMap.get(notification.inviteId)!.id,
          email: inviteMap.get(notification.inviteId)!.email,
          status: inviteMap.get(notification.inviteId)!.status,
          role: inviteMap.get(notification.inviteId)!.role,
          invitedBy: {
            email: inviteMap.get(notification.inviteId)!.invitedBy.email,
            fullName: inviteMap.get(notification.inviteId)!.invitedBy.fullName,
          },
        }
      : null,
  }));
}

export async function getActiveWorkspaceTemplates(): Promise<WorkspaceTemplateSummary[]> {
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    return [];
  }

  const templates = await prisma.projectTemplate.findMany({
    where: { workspaceId: context.activeWorkspace.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return templates.map((template) => ({
    id: template.id,
    name: template.name,
    description: template.description,
    taskCount: Array.isArray(template.taskTitles) ? template.taskTitles.length : 0,
    createdAt: template.createdAt.toISOString(),
  }));
}

export async function getActiveWorkspaceMemberWorkloads(): Promise<WorkspaceMemberWorkload[]> {
  const user = await requireUser();
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    return [];
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: context.activeWorkspace.id,
      },
    },
  });

  if (!membership) {
    return [];
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [members, groupedTasks, overdueTasks] = await Promise.all([
    prisma.workspaceMember.findMany({
      where: { workspaceId: context.activeWorkspace.id },
      include: { profile: true },
      orderBy: [{ role: "desc" }, { createdAt: "asc" }],
    }),
    prisma.task.groupBy({
      by: ["assigneeId", "status"],
      where: {
        project: {
          workspaceId: context.activeWorkspace.id,
          archivedAt: null,
        },
      },
      _count: { _all: true },
    }),
    prisma.task.groupBy({
      by: ["assigneeId"],
      where: {
        status: { not: "DONE" },
        dueDate: { lt: today },
        project: {
          workspaceId: context.activeWorkspace.id,
          archivedAt: null,
        },
      },
      _count: { _all: true },
    }),
  ]);

  const workloads = new Map<string | null, WorkspaceMemberWorkload>();

  for (const member of members) {
    workloads.set(member.profileId, {
      profileId: member.profileId,
      name: member.profile.fullName || member.profile.email,
      email: member.profile.email,
      openTasks: 0,
      completedTasks: 0,
      overdueTasks: 0,
      totalTasks: 0,
    });
  }

  workloads.set(null, {
    profileId: null,
    name: "Unassigned",
    email: null,
    openTasks: 0,
    completedTasks: 0,
    overdueTasks: 0,
    totalTasks: 0,
  });

  for (const row of groupedTasks) {
    const workload = workloads.get(row.assigneeId) ?? {
      profileId: row.assigneeId,
      name: "Former member",
      email: null,
      openTasks: 0,
      completedTasks: 0,
      overdueTasks: 0,
      totalTasks: 0,
    };

    workload.totalTasks += row._count._all;
    if (row.status === "DONE") {
      workload.completedTasks += row._count._all;
    } else {
      workload.openTasks += row._count._all;
    }
    workloads.set(row.assigneeId, workload);
  }

  for (const row of overdueTasks) {
    const workload = workloads.get(row.assigneeId);
    if (workload) {
      workload.overdueTasks = row._count._all;
    }
  }

  return Array.from(workloads.values())
    .filter((workload) => workload.profileId !== null || workload.totalTasks > 0)
    .sort((a, b) => b.openTasks - a.openTasks || a.name.localeCompare(b.name));
}

export async function getWorkspaceInviteCandidates(): Promise<WorkspaceInviteCandidate[]> {
  const user = await requireUser();
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    return [];
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: context.activeWorkspace.id,
      },
    },
  });

  if (!membership || !canWorkspace(membership.role, "inviteMembers")) {
    return [];
  }

  const profiles = await prisma.profile.findMany({
    where: {
      workspaces: {
        none: { workspaceId: context.activeWorkspace.id },
      },
    },
    orderBy: [{ fullName: "asc" }, { email: "asc" }],
    take: 60,
    select: {
      id: true,
      email: true,
      fullName: true,
      avatarUrl: true,
    },
  });

  return profiles;
}

export async function createWorkspace(formData: FormData) {
  const user = await requireUser();
  const parsedName = workspaceNameSchema.safeParse(getField(formData, "name"));

  if (!parsedName.success) {
    workspaceRedirect("/settings", "error", parsedName.error.issues[0]?.message || "Enter a valid workspace name.");
  }

  const workspace = await prisma.$transaction(async (tx) => {
    const createdWorkspace = await tx.workspace.create({
      data: {
        name: parsedName.data,
        slug: await createUniqueSlug(parsedName.data),
      },
    });

    await tx.workspaceMember.create({
      data: {
        role: WORKSPACE_OWNER_ROLE,
        profileId: user.id,
        workspaceId: createdWorkspace.id,
      },
    });

    return createdWorkspace;
  });

  (await cookies()).set(ACTIVE_WORKSPACE_COOKIE, workspace.id, getCookieOptions());
  revalidatePath("/", "layout");
  workspaceRedirect("/settings", "success", `${workspace.name} is ready.`);
}

export async function switchActiveWorkspace(workspaceId: string) {
  const user = await requireUser();
  const parsedWorkspaceId = workspaceIdSchema.safeParse(workspaceId);

  if (!parsedWorkspaceId.success) {
    return { ok: false, message: "Choose a valid workspace." };
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: parsedWorkspaceId.data,
      },
    },
  });

  if (!membership) {
    return { ok: false, message: "You do not have access to that workspace." };
  }

  (await cookies()).set(ACTIVE_WORKSPACE_COOKIE, parsedWorkspaceId.data, getCookieOptions());
  revalidatePath("/", "layout");
  return { ok: true, message: "Workspace switched." };
}

export async function addWorkspaceMember(formData: FormData) {
  const user = await requireUser();
  const workspaceId = workspaceIdSchema.safeParse(getField(formData, "workspaceId"));
  const email = memberEmailSchema.safeParse(getField(formData, "email"));
  const role = assignableWorkspaceRoleSchema.safeParse(getField(formData, "role") || WORKSPACE_MEMBER_ROLE);

  if (!workspaceId.success || !email.success || !role.success) {
    workspaceRedirect("/team", "error", "Enter a valid workspace, member email, and role.");
  }

  const ownerMembership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: workspaceId.data,
      },
    },
    include: { workspace: true },
  });

  if (!ownerMembership || !canWorkspace(ownerMembership.role, "inviteMembers")) {
    workspaceRedirect("/team", "error", "Only workspace owners and admins can add members.");
  }

  const profile = await prisma.profile.findFirst({
    where: {
      email: {
        equals: email.data,
        mode: "insensitive",
      },
    },
  });

  if (!profile) {
    workspaceRedirect(
      "/team",
      "error",
      "That user needs to sign in once before they can be added manually.",
    );
  }

  if (profile.id === user.id) {
    workspaceRedirect("/team", "error", "You are already in this workspace.");
  }

  const existingMember = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: profile.id,
        workspaceId: workspaceId.data,
      },
    },
  });

  if (existingMember) {
    workspaceRedirect("/team", "error", "That user is already a member.");
  }

  await prisma.workspaceMember.create({
    data: {
      role: role.data,
      profileId: profile.id,
      workspaceId: workspaceId.data,
    },
  });

  revalidatePath("/", "layout");
  workspaceRedirect(
    "/team",
    "success",
    `${profile.fullName || profile.email} has been added to ${ownerMembership.workspace.name}.`,
  );
}

export async function createWorkspaceInvite(formData: FormData) {
  const user = await requireUser();
  const workspaceId = workspaceIdSchema.safeParse(getField(formData, "workspaceId"));
  const email = inviteEmailSchema.safeParse(getField(formData, "email"));
  const role = assignableWorkspaceRoleSchema.safeParse(getField(formData, "role") || WORKSPACE_MEMBER_ROLE);

  if (!workspaceId.success || !email.success || !role.success) {
    workspaceRedirect("/team", "error", "Enter a valid workspace, invite email, and role.");
  }

  const ownerMembership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: workspaceId.data,
      },
    },
    include: { workspace: true },
  });

  if (!ownerMembership || !canWorkspace(ownerMembership.role, "inviteMembers")) {
    workspaceRedirect("/team", "error", "Only workspace owners and admins can invite members.");
  }

  const profile = await prisma.profile.findFirst({
    where: {
      email: {
        equals: email.data,
        mode: "insensitive",
      },
    },
  });

  const invite = await prisma.workspaceInvite.create({
    data: {
      email: email.data,
      token: crypto.randomUUID(),
      role: role.data,
      workspaceId: workspaceId.data,
      invitedById: user.id,
    },
  });

  if (profile) {
    await prisma.notification.create({
      data: {
        workspaceId: workspaceId.data,
        recipientId: profile.id,
        title: `Invite to ${ownerMembership.workspace.name}`,
        body: `${user.fullName || user.email} invited you to join ${ownerMembership.workspace.name} as ${role.data}. Accept or decline directly in KaziFlow.`,
        inviteId: invite.id,
      },
    });
  }

  revalidatePath("/", "layout");
  workspaceRedirect(
    "/team",
    "success",
    profile
      ? `Invite sent inside KaziFlow to ${email.data}.`
      : `Invite recorded for ${email.data}. They will need to sign in before in-app delivery is possible.`,
  );
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const notificationId = notificationIdSchema.safeParse(getField(formData, "notificationId"));
  const redirectPath = redirectPathSchema.safeParse(getField(formData, "redirectPath") || "/settings");

  if (!notificationId.success) {
    workspaceRedirect("/settings", "error", "Choose a valid notification.");
  }

  await prisma.notification.updateMany({
    where: {
      id: notificationId.data,
      recipientId: user.id,
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });

  revalidatePath("/", "layout");
  workspaceRedirect(redirectPath.success ? redirectPath.data : "/settings", "success", "Notification marked read.");
}

export async function respondToWorkspaceInvite(formData: FormData) {
  const user = await requireUser();
  const inviteId = inviteIdSchema.safeParse(getField(formData, "inviteId"));
  const response = z.enum(["accepted", "declined"]).safeParse(getField(formData, "response"));
  const redirectPath = redirectPathSchema.safeParse(getField(formData, "redirectPath") || "/team");

  if (!inviteId.success || !response.success) {
    workspaceRedirect("/team", "error", "Choose a valid invite response.");
  }

  const invite = await prisma.workspaceInvite.findUnique({
    where: { id: inviteId.data },
    include: { workspace: true },
  });

  if (!invite || invite.email.toLowerCase() !== user.email) {
    workspaceRedirect("/team", "error", "That invite is not available for your account.");
  }

  if (invite.status !== "pending") {
    workspaceRedirect(
      redirectPath.success ? redirectPath.data : "/team",
      "error",
      `That invite has already been ${invite.status}.`,
    );
  }

  if (response.data === "declined") {
    await prisma.$transaction([
      prisma.workspaceInvite.update({
        where: { id: invite.id },
        data: { status: "declined" },
      }),
      prisma.notification.updateMany({
        where: { inviteId: invite.id, recipientId: user.id },
        data: { readAt: new Date() },
      }),
    ]);

    revalidatePath("/", "layout");
    workspaceRedirect(
      redirectPath.success ? redirectPath.data : "/team",
      "success",
      `Invite to ${invite.workspace.name} declined.`,
    );
  }

  await prisma.$transaction([
    prisma.workspaceMember.upsert({
      where: {
        profileId_workspaceId: {
          profileId: user.id,
          workspaceId: invite.workspaceId,
        },
      },
      create: {
        role: invite.role,
        profileId: user.id,
        workspaceId: invite.workspaceId,
      },
      update: {},
    }),
    prisma.workspaceInvite.update({
      where: { id: invite.id },
      data: { status: "accepted" },
    }),
    prisma.notification.updateMany({
      where: { inviteId: invite.id, recipientId: user.id },
      data: { readAt: new Date() },
    }),
  ]);

  (await cookies()).set(ACTIVE_WORKSPACE_COOKIE, invite.workspaceId, getCookieOptions());
  revalidatePath("/", "layout");
  workspaceRedirect(
    redirectPath.success ? redirectPath.data : "/team",
    "success",
    `You joined ${invite.workspace.name}.`,
  );
}

export async function sendWorkspaceAnnouncement(formData: FormData) {
  const user = await requireUser();
  const workspaceId = workspaceIdSchema.safeParse(getField(formData, "workspaceId"));
  const title = announcementTitleSchema.safeParse(getField(formData, "title"));
  const body = announcementBodySchema.safeParse(getField(formData, "body"));

  if (!workspaceId.success || !title.success || !body.success) {
    workspaceRedirect("/team", "error", "Enter a valid announcement title and message.");
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      profileId_workspaceId: {
        profileId: user.id,
        workspaceId: workspaceId.data,
      },
    },
    include: { workspace: true },
  });

  if (!membership || !canWorkspace(membership.role, "inviteMembers")) {
    workspaceRedirect("/team", "error", "Only workspace owners and admins can send announcements.");
  }

  const recipients = await prisma.workspaceMember.findMany({
    where: {
      workspaceId: workspaceId.data,
      profileId: { not: user.id },
    },
    select: { profileId: true },
  });

  await prisma.notification.createMany({
    data: recipients.map((recipient) => ({
      workspaceId: workspaceId.data,
      recipientId: recipient.profileId,
      title: title.data,
      body: body.data,
    })),
  });

  revalidatePath("/", "layout");
  workspaceRedirect("/team", "success", `Announcement sent to ${recipients.length} member${recipients.length === 1 ? "" : "s"}.`);
}
