"use client";

import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { SubmitButton } from "@/src/components/ui/submit-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/src/components/ui/chart";
import { NeoIcon, type NeoIconName } from "@/src/components/ui/neo-icon";
import type { DashboardOverview } from "@/src/features/dashboard/types";
import { respondToWorkspaceInvite } from "@/src/features/workspaces/actions";
import { canWorkspace } from "@/src/features/workspaces/permissions";
import type { NotificationSummary } from "@/src/features/workspaces/types";

type DashboardHomeProps = {
  overview: DashboardOverview;
  notifications: NotificationSummary[];
  activeRole: string | null;
};

const metricIcons: Record<string, NeoIconName> = {
  totalProjects: "folder",
  openTasks: "attention",
  completedTasks: "check",
  overdueTasks: "time",
};

const statusChartConfig = {
  value: { label: "Tasks", color: "var(--main)" },
};

const priorityChartConfig = {
  value: { label: "Tasks", color: "var(--danger)" },
};

export default function DashboardHome({
  overview,
  notifications,
  activeRole,
}: DashboardHomeProps) {
  const hasTaskData =
    overview.tasksByStatus.some((item) => item.value > 0) ||
    overview.tasksByPriority.some((item) => item.value > 0);
  const pendingInvites = notifications.filter(
    (notification) => notification.invite?.status === "pending",
  );
  const canSeeMemberWorkload =
    canWorkspace(activeRole, "assignTask") || canWorkspace(activeRole, "inviteMembers");

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">
            {overview.workspaceName || "Operations overview"}
          </Badge>
          <h1>Workspace performance at a glance.</h1>
          <p>
            Track project volume, open work, completion, overdue pressure, and
            team ownership from the active workspace.
          </p>
        </div>
        <div className="neo-hero-actions">
          <Button asChild>
            <Link href="/projects">
              <NeoIcon name="folder" size={20} /> Projects
            </Link>
          </Button>
          <Button asChild variant="neutral">
            <Link href="/team">
              <NeoIcon name="apps" size={20} /> Team
            </Link>
          </Button>
        </div>
      </section>

      {!overview.hasActiveWorkspace ? (
        <section className="neo-section">
          <Card>
            <CardHeader>
              <CardTitle>No active workspace</CardTitle>
              <CardDescription>
                Create a workspace before dashboard metrics can be calculated.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/settings">
                  <NeoIcon name="add" size={20} /> Create workspace
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      ) : null}

      {pendingInvites.length > 0 ? (
        <section className="neo-section">
          <div className="neo-section-header">
            <div>
              <h2 className="neo-section-title">Workspace Invites</h2>
              <p className="neo-section-subtitle">
                Accept or decline workspace invitations without leaving the dashboard.
              </p>
            </div>
            <Badge>{pendingInvites.length} pending</Badge>
          </div>
          <div className="neo-grid">
            {pendingInvites.map((notification) => (
              <Card key={notification.id}>
                <CardHeader>
                  <CardTitle>{notification.workspace.name}</CardTitle>
                  <CardDescription>{notification.body}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="neo-workspace-focus">
                    <div>
                      <span>Invited by</span>
                      <strong>
                        {notification.invite?.invitedBy.fullName ||
                          notification.invite?.invitedBy.email}
                      </strong>
                      <p>
                        Role: {formatRoleLabel(notification.invite?.role || "member")}
                      </p>
                    </div>
                    <Badge>
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </Badge>
                  </div>
                  <div className="neo-invite-actions">
                    <form action={respondToWorkspaceInvite}>
                      <input
                        type="hidden"
                        name="inviteId"
                        value={notification.invite?.id || ""}
                      />
                      <input type="hidden" name="response" value="accepted" />
                      <input type="hidden" name="redirectPath" value="/" />
                      <SubmitButton type="submit" size="sm" pendingLabel="Accepting…">
                        <NeoIcon name="check" size={16} /> Accept
                      </SubmitButton>
                    </form>
                    <form action={respondToWorkspaceInvite}>
                      <input
                        type="hidden"
                        name="inviteId"
                        value={notification.invite?.id || ""}
                      />
                      <input type="hidden" name="response" value="declined" />
                      <input type="hidden" name="redirectPath" value="/" />
                      <SubmitButton
                        type="submit"
                        size="sm"
                        variant="neutral"
                        pendingLabel="Declining…"
                      >
                        Decline
                      </SubmitButton>
                    </form>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Task Summary</h2>
            <p className="neo-section-subtitle">
              Live totals from active projects in the selected workspace.
            </p>
          </div>
          <Badge>{overview.workspaceName || "No workspace"}</Badge>
        </div>
        <div className="neo-stats">
          {overview.metrics.map((metric) => (
            <Card key={metric.key}>
              <CardHeader>
                <CardTitle>{metric.label}</CardTitle>
                <NeoIcon name={metricIcons[metric.key]} size={28} />
              </CardHeader>
              <CardContent>
                <p className="neo-stat-value">{metric.value}</p>
                <p className="text-sm">{metric.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Task Distribution</h2>
            <p className="neo-section-subtitle">
              Breakdown by status and priority.
            </p>
          </div>
          <Badge>{hasTaskData ? "Live data" : "No tasks yet"}</Badge>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Tasks by status</CardTitle>
              <CardDescription>
                Current state across all active workspace tasks.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={statusChartConfig} className="h-[280px] w-full">
                <BarChart data={overview.tasksByStatus}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} width={28} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" fill="var(--color-value)" radius={6} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tasks by priority</CardTitle>
              <CardDescription>
                Urgency mix for the current workload.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={priorityChartConfig} className="h-[280px] w-full">
                <BarChart data={overview.tasksByPriority}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} width={28} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" fill="var(--color-value)" radius={6} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </section>

      {canSeeMemberWorkload ? (
        <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Tasks Per Member</h2>
            <p className="neo-section-subtitle">
              Assignment load by workspace member, including completed work.
            </p>
          </div>
          <Badge>{overview.tasksPerMember.length} members</Badge>
        </div>
        {overview.tasksPerMember.length > 0 ? (
          <div className="neo-member-load-grid">
            {overview.tasksPerMember.map((member) => (
              <article className="neo-member-load-card" key={member.memberId || "unassigned"}>
                <div className="neo-member-load-header">
                  <div>
                    <h3>{member.name}</h3>
                    {member.email ? <p>{member.email}</p> : null}
                  </div>
                  <Badge>{member.totalTasks} total</Badge>
                </div>
                <div className="neo-member-load-metrics">
                  <div>
                    <span>Open</span>
                    <strong>{member.openTasks}</strong>
                  </div>
                  <div>
                    <span>Done</span>
                    <strong>{member.completedTasks}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="neo-empty-state">
                <NeoIcon name="folder" size={32} />
                <div>
                  <h3>No assignments yet</h3>
                  <p>Create and assign tasks to see member workload here.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </section>
      ) : null}
    </>
  );
}

function formatRoleLabel(role: string) {
  return role.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
