"use client";

import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Switch } from "@/src/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

import { useTheme } from "@/src/features/dashboard/theme";
import {
  createWorkspace,
  respondToWorkspaceInvite,
} from "@/src/features/workspaces/actions";
import type {
  NotificationSummary,
  WorkspaceContext,
  WorkspaceTemplateSummary,
} from "@/src/features/workspaces/types";

type SettingsViewProps = {
  workspaceContext: WorkspaceContext;
  templates: WorkspaceTemplateSummary[];
  notifications: NotificationSummary[];
  workspaceSuccess?: string;
  workspaceError?: string;
};

export default function SettingsView({
  workspaceContext,
  templates,
  notifications,
  workspaceSuccess,
  workspaceError,
}: SettingsViewProps) {
  const { theme, effectiveTheme, isDark, setTheme, palette, palettes, setPalette, isSaving } =
    useTheme();
  const activeWorkspace = workspaceContext.activeWorkspace;
  const ownedWorkspaceCount = workspaceContext.workspaces.filter(
    (workspace) => workspace.role === "owner",
  ).length;
  const totalMemberSeats = workspaceContext.workspaces.reduce(
    (total, workspace) => total + workspace.memberCount,
    0,
  );

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">Workspace control</Badge>
          <h1>Settings</h1>
          <p>
            Create workspaces, review your access, and tune the interface for
            the way your team works.
          </p>
        </div>
        <div className="neo-hero-actions">
          <Button asChild>
            <Link href="/team">
              <NeoIcon name="apps" size={20} /> Manage members
            </Link>
          </Button>
        </div>
      </section>

      <section className="neo-section">
        {workspaceSuccess ? (
          <Alert>
            <NeoIcon name="check" size={24} />
            <AlertTitle>Workspace updated</AlertTitle>
            <AlertDescription>{workspaceSuccess}</AlertDescription>
          </Alert>
        ) : null}
        {workspaceError ? (
          <Alert>
            <NeoIcon name="attention" size={24} />
            <AlertTitle>Workspace action failed</AlertTitle>
            <AlertDescription>{workspaceError}</AlertDescription>
          </Alert>
        ) : null}
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Workspace settings</h2>
            <p className="neo-section-subtitle">
              Create a workspace and review the workspaces you can access.
            </p>
          </div>
        </div>
        <div className="neo-metric-strip" aria-label="Workspace summary">
          <div>
            <span>Total workspaces</span>
            <strong>{workspaceContext.workspaces.length}</strong>
          </div>
          <div>
            <span>Owned by you</span>
            <strong>{ownedWorkspaceCount}</strong>
          </div>
          <div>
            <span>Member seats</span>
            <strong>{totalMemberSeats}</strong>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Create workspace</CardTitle>
              <CardDescription>
                You are added as the owner immediately after creation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={createWorkspace} className="grid gap-4">
                <label className="neo-field-label">
                  <span>Workspace name</span>
                  <Input
                    name="name"
                    minLength={2}
                    maxLength={80}
                    required
                    placeholder="Acme Operations"
                  />
                  <small>
                    Use the organization, team, or client name people already
                    recognize.
                  </small>
                </label>
                <Button type="submit">
                  <NeoIcon name="add" size={20} /> Create workspace
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active workspace</CardTitle>
              <CardDescription>
                This is the workspace used for Team and member actions.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="neo-workspace-focus">
                <div>
                  <span>Current</span>
                  <strong>
                    {activeWorkspace?.name || "No workspace selected"}
                  </strong>
                </div>
                <Badge>{activeWorkspace?.role || "No role"}</Badge>
                <p>
                  {activeWorkspace
                    ? `${activeWorkspace.memberCount} member${activeWorkspace.memberCount === 1 ? "" : "s"} can access this workspace.`
                    : "Create a workspace to start organizing projects and members."}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Your workspaces</h2>
            <p className="neo-section-subtitle">
              Workspaces are only listed when your profile is a member.
            </p>
          </div>
          <Badge>{workspaceContext.workspaces.length} total</Badge>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Workspace access</CardTitle>
            <CardDescription>
              The active workspace is used for team membership actions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {workspaceContext.workspaces.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Members</TableHead>
                    <TableHead>State</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workspaceContext.workspaces.map((workspace) => (
                    <TableRow
                      key={workspace.id}
                      className={
                        workspace.id === activeWorkspace?.id
                          ? "neo-active-row"
                          : undefined
                      }
                    >
                      <TableCell>
                        <span className="neo-table-primary">
                          {workspace.name}
                        </span>
                        <span className="neo-table-secondary">
                          /{workspace.slug}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge>{workspace.role}</Badge>
                      </TableCell>
                      <TableCell>{workspace.memberCount}</TableCell>
                      <TableCell>
                        {workspace.id === activeWorkspace?.id ? (
                          <Badge>Active</Badge>
                        ) : (
                          <span className="neo-table-secondary">Available</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="neo-empty-state">
                <NeoIcon name="folder" size={32} />
                <div>
                  <h3>No workspaces yet</h3>
                  <p>Create your first workspace to start adding members.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="neo-section" id="appearance">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Theme palette</h2>
            <p className="neo-section-subtitle">
              Choose the visual tone for your workspace.
            </p>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Theme preferences sync with your profile across devices.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="flex flex-col gap-3 rounded-base border-2 border-border bg-main p-4 text-main-foreground sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-heading">Theme mode</p>
                <p className="text-sm">
                  {theme === "system"
                    ? `Following this device: ${effectiveTheme}.`
                    : "Saved to your profile for every device."}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={theme === "system" ? "default" : "neutral"}
                    onClick={() => setTheme("system")}
                  >
                    Device
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={theme === "light" ? "default" : "neutral"}
                    onClick={() => setTheme("light")}
                  >
                    Light
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={theme === "dark" ? "default" : "neutral"}
                    onClick={() => setTheme("dark")}
                  >
                    Dark
                  </Button>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <span>Dark</span>
                  <Switch
                    checked={isDark}
                    onCheckedChange={(checked) =>
                      setTheme(checked ? "dark" : "light")
                    }
                  />
                </label>
              </div>
            </div>
            <p className="neo-section-subtitle">
              {isSaving
                ? "Saving theme preference..."
                : "Theme preference syncs from the database when you sign in."}
            </p>
          </CardContent>
        </Card>
        <div className="neo-palette-grid">
          {palettes.map((option) => (
            <button
              key={option.id}
              type="button"
              className={
                option.id === palette
                  ? "neo-palette-card is-active"
                  : "neo-palette-card"
              }
              onClick={() => setPalette(option.id)}
              aria-pressed={option.id === palette}
            >
              <div className="neo-palette-header">
                <span className="neo-palette-title">{option.label}</span>
                {option.id === palette ? <Badge>Active</Badge> : null}
              </div>
              <p className="neo-palette-desc">{option.description}</p>
              <div className="neo-palette-swatches">
                {option.swatches.map((swatch) => (
                  <span
                    key={swatch}
                    className="neo-palette-swatch"
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Templates and notifications</h2>
            <p className="neo-section-subtitle">
              Project templates saved from project pages and recent account
              alerts.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Project templates</CardTitle>
              <CardDescription>
                Reusable project starting points.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {templates.length > 0 ? (
                templates.map((template) => (
                  <div className="neo-workspace-focus" key={template.id}>
                    <div>
                      <span>{template.taskCount} tasks</span>
                      <strong>{template.name}</strong>
                      <p>{template.description || "No description."}</p>
                    </div>
                    <Badge>
                      {new Date(template.createdAt).toLocaleDateString()}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="neo-muted-copy">
                  Save a project as a template from its detail page.
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                Recent updates tied to your profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div className="neo-workspace-focus" key={notification.id}>
                    <div>
                      <span>
                        {notification.invite
                          ? `Invite ${notification.invite.status}`
                          : notification.readAt
                            ? "Read"
                            : "Unread"}
                      </span>
                      <strong>{notification.title}</strong>
                      <p>{notification.body}</p>
                      <p>{notification.workspace.name}</p>
                    </div>
                    <div className="grid gap-2">
                      <Badge>
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </Badge>
                      {notification.invite?.status === "pending" ? (
                        <div className="neo-invite-actions">
                          <form action={respondToWorkspaceInvite}>
                            <input
                              type="hidden"
                              name="inviteId"
                              value={notification.invite.id}
                            />
                            <input type="hidden" name="response" value="accepted" />
                            <input type="hidden" name="redirectPath" value="/settings" />
                            <Button type="submit" size="sm">
                              <NeoIcon name="check" size={16} /> Accept
                            </Button>
                          </form>
                          <form action={respondToWorkspaceInvite}>
                            <input
                              type="hidden"
                              name="inviteId"
                              value={notification.invite.id}
                            />
                            <input type="hidden" name="response" value="declined" />
                            <input type="hidden" name="redirectPath" value="/settings" />
                            <Button type="submit" size="sm" variant="neutral">
                              Decline
                            </Button>
                          </form>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))
              ) : (
                <p className="neo-muted-copy">No notifications yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
