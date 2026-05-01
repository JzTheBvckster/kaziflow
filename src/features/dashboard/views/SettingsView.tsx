"use client";

import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { SubmitButton } from "@/src/components/ui/submit-button";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

import { useTheme } from "@/src/features/dashboard/theme";
import { createWorkspace } from "@/src/features/workspaces/actions";
import { canWorkspace } from "@/src/features/workspaces/permissions";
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
  const {
    theme,
    effectiveTheme,
    setTheme,
    palette,
    palettes,
    setPalette,
    isSaving,
  } = useTheme();
  const activeWorkspace = workspaceContext.activeWorkspace;
  const canCreateWorkspace =
    !activeWorkspace || canWorkspace(activeWorkspace.role, "createWorkspace");
  const canSeeWorkspaceAdminDetails = canWorkspace(
    activeWorkspace?.role,
    "inviteMembers",
  );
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
          <Alert className="animate-in fade-in zoom-in duration-300">
            <NeoIcon name="check" size={24} />
            <AlertTitle>Workspace updated</AlertTitle>
            <AlertDescription>{workspaceSuccess}</AlertDescription>
          </Alert>
        ) : null}
        {workspaceError ? (
          <Alert className="animate-in fade-in zoom-in duration-300 border-danger/50 bg-danger/10">
            <NeoIcon name="attention" size={24} className="text-danger" />
            <AlertTitle className="text-danger">Workspace action failed</AlertTitle>
            <AlertDescription>{workspaceError}</AlertDescription>
          </Alert>
        ) : null}
        <div className="neo-section-header">
          <h2 className="neo-section-title">Workspace settings</h2>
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
        {canCreateWorkspace ? (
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
                <SubmitButton type="submit" pendingLabel="Creating…">
                  <NeoIcon name="add" size={20} /> Create workspace
                </SubmitButton>
              </form>
            </CardContent>
          </Card>
        ) : null}
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <h2 className="neo-section-title">Your workspaces</h2>
          <Badge>{workspaceContext.workspaces.length} total</Badge>
        </div>
        <Card>
          <CardContent className="pt-6">
            {workspaceContext.workspaces.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    {canSeeWorkspaceAdminDetails ? (
                      <TableHead>Members</TableHead>
                    ) : null}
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
                      {canSeeWorkspaceAdminDetails ? (
                        <TableCell>{workspace.memberCount}</TableCell>
                      ) : null}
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
          <h2 className="neo-section-title">Appearance</h2>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Theme</CardTitle>
            <CardDescription>
              Theme preferences sync with your profile across devices.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="flex flex-col gap-3 rounded-base border-2 border-border bg-main p-4 text-main-foreground sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-heading">Theme mode</p>
                <p className="text-sm">
                  Saved to your profile, with system mode following this device.
                </p>
              </div>
              <div
                className="neo-theme-mode-grid"
                role="group"
                aria-label="Theme mode"
              >
                {(["system", "light", "dark"] as const).map((mode) => (
                  <Button
                    aria-pressed={theme === mode}
                    key={mode}
                    onClick={() => setTheme(mode)}
                    size="sm"
                    type="button"
                    variant={theme === mode ? "default" : "neutral"}
                  >
                    {mode === "system"
                      ? "System"
                      : mode === "light"
                        ? "Light"
                        : "Dark"}
                  </Button>
                ))}
              </div>
            </div>
            <p className="neo-section-subtitle">
              {isSaving
                ? "Saving theme preference…"
                : `Theme preference syncs from the database when you sign in. Current mode: ${effectiveTheme}.`}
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
          <h2 className="neo-section-title">Project templates</h2>
          <Badge>{templates.length} saved</Badge>
        </div>
        <Card>
          <CardContent className="grid gap-3 pt-6">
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
        {notifications.length > 0 ? (
          <p className="neo-section-subtitle">
            Notifications and invites are managed in{" "}
            <Link href="/team#team-notifications">Team</Link>.
          </p>
        ) : null}
      </section>
    </>
  );
}


