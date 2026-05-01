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
    canWorkspace(activeRole, "assignTask") ||
    canWorkspace(activeRole, "inviteMembers");

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">
            {overview.workspaceName || "Operations overview"}
          </Badge>
          <h1>Workspace at a glance.</h1>
          <p>Click any metric to filter and view related tasks and projects.</p>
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
            <h2 className="neo-section-title">Pending Invites</h2>
            <Badge>{pendingInvites.length}</Badge>
          </div>
          <div className="neo-grid">
            {pendingInvites.map((notification) => (
              <Card key={notification.id}>
                <CardHeader>
                  <CardTitle className="text-base">
                    {notification.workspace.name}
                  </CardTitle>
                  <CardDescription>
                    Invited by{" "}
                    {notification.invite?.invitedBy.fullName ||
                      notification.invite?.invitedBy.email}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <form action={respondToWorkspaceInvite}>
                    <input
                      type="hidden"
                      name="inviteId"
                      value={notification.invite?.id || ""}
                    />
                    <input type="hidden" name="response" value="accepted" />
                    <input type="hidden" name="redirectPath" value="/" />
                    <SubmitButton
                      type="submit"
                      size="sm"
                      pendingLabel="Accepting…"
                    >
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
              Click any metric to view related tasks.
            </p>
          </div>
          <Badge>{overview.workspaceName || "No workspace"}</Badge>
        </div>
        <div className="neo-stats">
          {overview.metrics.map((metric) => (
            <Link
              key={metric.key}
              href={
                metric.key === "openTasks"
                  ? "/projects?view=open"
                  : metric.key === "completedTasks"
                    ? "/projects?view=completed"
                    : metric.key === "overdueTasks"
                      ? "/projects?view=overdue"
                      : "/projects"
              }
              className="block h-full"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <Card className="h-full cursor-pointer hover:opacity-80 transition-opacity">
                <CardHeader>
                  <CardTitle>{metric.label}</CardTitle>
                  <NeoIcon name={metricIcons[metric.key]} size={28} />
                </CardHeader>
                <CardContent>
                  <p className="neo-stat-value">{metric.value}</p>
                  <p className="text-sm text-muted-foreground">
                    {metric.detail}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {notifications.filter((n) => !n.invite).length > 0 ? (
        <section className="neo-section">
          <div className="neo-section-header">
            <h2 className="neo-section-title">Recent Activity</h2>
            <Badge>{notifications.filter((n) => !n.invite).length}</Badge>
          </div>
          <div className="space-y-2">
            {notifications
              .filter((n) => !n.invite)
              .slice(0, 5)
              .map((notification) => (
                <Link
                  key={notification.id}
                  href="/team#team-notifications"
                  className="block"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <Card className="border-l-4 border-l-main cursor-pointer hover:opacity-80 transition-opacity">
                    <CardContent className="pt-4 pb-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <p className="font-medium text-sm">
                            {notification.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {notification.body}
                          </p>
                        </div>
                        <Badge
                          variant="neutral"
                          className="text-xs whitespace-nowrap"
                        >
                          {new Date(notification.createdAt).toLocaleDateString(
                            undefined,
                            { month: "short", day: "numeric" },
                          )}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
          </div>
        </section>
      ) : null}

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Task Distribution</h2>
            <p className="neo-section-subtitle">By status and priority.</p>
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
              <ChartContainer
                config={statusChartConfig}
                className="h-[280px] w-full"
              >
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
              <ChartContainer
                config={priorityChartConfig}
                className="h-[280px] w-full"
              >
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
                <Link
                  href="/team"
                  key={member.memberId || "unassigned"}
                  className="block h-full"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <article className="neo-member-load-card h-full cursor-pointer hover:opacity-80 transition-opacity">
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
                </Link>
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
