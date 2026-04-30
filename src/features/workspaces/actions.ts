"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { User } from "@supabase/supabase-js";
import { z } from "zod";

import { prisma } from "@/src/lib/prisma";
import { createClient } from "@/src/lib/supabase/server";
import type {
  WorkspaceContext,
  WorkspaceMemberSummary,
  WorkspaceSummary,
} from "@/src/features/workspaces/types";

const ACTIVE_WORKSPACE_COOKIE = "kaziflow_active_workspace";
const WORKSPACE_OWNER_ROLE = "owner";
const WORKSPACE_MEMBER_ROLE = "member";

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

export async function getWorkspaceContext(): Promise<WorkspaceContext> {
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
}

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

  if (!workspaceId.success || !email.success) {
    workspaceRedirect("/team", "error", "Enter a valid workspace and member email.");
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

  if (!ownerMembership || ownerMembership.role !== WORKSPACE_OWNER_ROLE) {
    workspaceRedirect("/team", "error", "Only workspace owners can add members.");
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
      role: WORKSPACE_MEMBER_ROLE,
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
