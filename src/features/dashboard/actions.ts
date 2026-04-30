"use server";

import { revalidatePath } from "next/cache";
import type { User } from "@supabase/supabase-js";
import { z } from "zod";

import { prisma } from "@/src/lib/prisma";
import { createClient } from "@/src/lib/supabase/server";
import { getWorkspaceContext } from "@/src/features/workspaces/actions";
import type {
  DashboardBreakdownItem,
  DashboardMemberTaskItem,
  DashboardOverview,
  ThemeMode,
  ThemePalette,
  UserThemePreference,
} from "@/src/features/dashboard/types";

const TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "BLOCKED",
  "DONE",
] as const;
const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
const THEME_MODES = ["light", "dark", "system"] as const;
const THEME_PALETTES = [
  "invincible",
  "omniman",
  "viltrumite",
  "oliver",
] as const;

const themeModeSchema = z.enum(THEME_MODES);
const themePaletteSchema = z.enum(THEME_PALETTES);

type AuthenticatedUser = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
};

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

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return toAuthenticatedUser(user);
}

async function upsertProfile(user: AuthenticatedUser) {
  return prisma.profile.upsert({
    where: { id: user.id },
    create: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
    },
    update: {
      email: user.email,
      fullName: user.fullName || undefined,
      avatarUrl: user.avatarUrl || undefined,
    },
    select: {
      themeMode: true,
      themePalette: true,
    },
  });
}

function formatEnum(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function emptyStatusBreakdown(): DashboardBreakdownItem[] {
  return TASK_STATUSES.map((status) => ({
    key: status,
    label: formatEnum(status),
    value: 0,
  }));
}

function emptyPriorityBreakdown(): DashboardBreakdownItem[] {
  return TASK_PRIORITIES.map((priority) => ({
    key: priority,
    label: formatEnum(priority),
    value: 0,
  }));
}

function mergeBreakdown(
  base: DashboardBreakdownItem[],
  rows: Array<{ key: string; value: number }>,
) {
  const counts = new Map(rows.map((row) => [row.key, row.value]));

  return base.map((item) => ({
    ...item,
    value: counts.get(item.key) ?? 0,
  }));
}

export async function getUserThemePreference(): Promise<UserThemePreference> {
  const user = await getAuthenticatedUser();

  if (!user) {
    return {
      theme: "system",
      palette: "invincible",
    };
  }

  const profile = await upsertProfile(user);

  return {
    theme: profile.themeMode as ThemeMode,
    palette: profile.themePalette as ThemePalette,
  };
}

export async function saveThemePreference(input: {
  theme: string;
  palette: string;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    return { ok: false, message: "Sign in before saving theme preferences." };
  }

  const theme = themeModeSchema.safeParse(input.theme);
  const palette = themePaletteSchema.safeParse(input.palette);

  if (!theme.success || !palette.success) {
    return { ok: false, message: "Choose a valid theme and palette." };
  }

  await upsertProfile(user);
  await prisma.profile.update({
    where: { id: user.id },
    data: {
      themeMode: theme.data,
      themePalette: palette.data,
    },
  });

  revalidatePath("/", "layout");
  return { ok: true, message: "Theme preference saved." };
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace) {
    return {
      hasActiveWorkspace: false,
      workspaceName: null,
      metrics: [
        { key: "totalProjects", label: "Total projects", value: 0, detail: "Create a workspace first" },
        { key: "openTasks", label: "Open tasks", value: 0, detail: "No active workspace" },
        { key: "completedTasks", label: "Completed tasks", value: 0, detail: "No active workspace" },
        { key: "overdueTasks", label: "Overdue tasks", value: 0, detail: "No active workspace" },
      ],
      tasksByStatus: emptyStatusBreakdown(),
      tasksByPriority: emptyPriorityBreakdown(),
      tasksPerMember: [],
    };
  }

  const workspaceId = context.activeWorkspace.id;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const taskWhere = {
    project: {
      workspaceId,
      archivedAt: null,
    },
  };

  const [
    totalProjects,
    openTasks,
    completedTasks,
    overdueTasks,
    statusRows,
    priorityRows,
    memberRows,
    members,
  ] = await Promise.all([
    prisma.project.count({
      where: {
        workspaceId,
        archivedAt: null,
      },
    }),
    prisma.task.count({
      where: {
        ...taskWhere,
        status: { not: "DONE" },
      },
    }),
    prisma.task.count({
      where: {
        ...taskWhere,
        status: "DONE",
      },
    }),
    prisma.task.count({
      where: {
        ...taskWhere,
        status: { not: "DONE" },
        dueDate: { lt: today },
      },
    }),
    prisma.task.groupBy({
      by: ["status"],
      where: taskWhere,
      _count: { _all: true },
    }),
    prisma.task.groupBy({
      by: ["priority"],
      where: taskWhere,
      _count: { _all: true },
    }),
    prisma.task.groupBy({
      by: ["assigneeId", "status"],
      where: taskWhere,
      _count: { _all: true },
    }),
    prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: { profile: true },
      orderBy: [{ role: "desc" }, { createdAt: "asc" }],
    }),
  ]);

  const memberTotals = new Map<string | null, DashboardMemberTaskItem>();

  for (const member of members) {
    memberTotals.set(member.profileId, {
      memberId: member.profileId,
      name: member.profile.fullName || member.profile.email,
      email: member.profile.email,
      openTasks: 0,
      completedTasks: 0,
      totalTasks: 0,
    });
  }

  memberTotals.set(null, {
    memberId: null,
    name: "Unassigned",
    email: null,
    openTasks: 0,
    completedTasks: 0,
    totalTasks: 0,
  });

  for (const row of memberRows) {
    const member = memberTotals.get(row.assigneeId) ?? {
      memberId: row.assigneeId,
      name: "Former member",
      email: null,
      openTasks: 0,
      completedTasks: 0,
      totalTasks: 0,
    };
    const count = row._count._all;

    member.totalTasks += count;
    if (row.status === "DONE") {
      member.completedTasks += count;
    } else {
      member.openTasks += count;
    }

    memberTotals.set(row.assigneeId, member);
  }

  const tasksPerMember = Array.from(memberTotals.values())
    .filter((member) => member.totalTasks > 0 || member.memberId !== null)
    .sort((a, b) => b.totalTasks - a.totalTasks || a.name.localeCompare(b.name));

  return {
    hasActiveWorkspace: true,
    workspaceName: context.activeWorkspace.name,
    metrics: [
      {
        key: "totalProjects",
        label: "Total projects",
        value: totalProjects,
        detail: `${context.activeWorkspace.name} active projects`,
      },
      {
        key: "openTasks",
        label: "Open tasks",
        value: openTasks,
        detail: "Everything not marked done",
      },
      {
        key: "completedTasks",
        label: "Completed tasks",
        value: completedTasks,
        detail: "Done tasks across active projects",
      },
      {
        key: "overdueTasks",
        label: "Overdue tasks",
        value: overdueTasks,
        detail: "Open tasks past due today",
      },
    ],
    tasksByStatus: mergeBreakdown(
      emptyStatusBreakdown(),
      statusRows.map((row) => ({
        key: row.status,
        value: row._count._all,
      })),
    ),
    tasksByPriority: mergeBreakdown(
      emptyPriorityBreakdown(),
      priorityRows.map((row) => ({
        key: row.priority,
        value: row._count._all,
      })),
    ),
    tasksPerMember,
  };
}
