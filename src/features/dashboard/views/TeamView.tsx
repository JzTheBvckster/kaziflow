"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import { showProductionPlaceholder } from "@/src/components/production-placeholder";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/components/ui/collapsible";
import { Input } from "@/src/components/ui/input";
import { Progress } from "@/src/components/ui/progress";
import { Skeleton } from "@/src/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

import { teamMembers, teamSignals } from "@/src/features/dashboard/data";
import { createWorkspaceInvite } from "@/src/features/workspaces/actions";
import type {
  NotificationSummary,
  WorkspaceContext,
  WorkspaceInviteSummary,
  WorkspaceMemberSummary,
} from "@/src/features/workspaces/types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

type TeamViewProps = {
  workspaceContext: WorkspaceContext;
  members: WorkspaceMemberSummary[];
  invites: WorkspaceInviteSummary[];
  notifications: NotificationSummary[];
  workspaceSuccess?: string;
  workspaceError?: string;
};

export default function TeamView({
  workspaceContext,
  members,
  invites,
  notifications,
  workspaceSuccess,
  workspaceError,
}: TeamViewProps) {
  const [panelOpen, setPanelOpen] = useState(true);
  const activeWorkspace = workspaceContext.activeWorkspace;
  const canAddMembers = activeWorkspace?.role === "owner";
  const ownerCount = members.filter((member) => member.role === "owner").length;

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">People and presence</Badge>
          <h1>Team</h1>
          <p>
            Manage workspace access first, then keep handoffs and ownership
            visible for the team.
          </p>
        </div>
        <div className="neo-hero-actions">
          <Button onClick={showProductionPlaceholder}>
            <NeoIcon name="message" size={20} /> {notifications.filter((item) => !item.readAt).length} alerts
          </Button>
          <Button asChild variant="neutral">
            <Link href="/settings">
              <NeoIcon name="filters" size={20} /> Workspace settings
            </Link>
          </Button>
        </div>
      </section>

      <section className="neo-section">
        {workspaceSuccess ? (
          <Alert>
            <NeoIcon name="check" size={24} />
            <AlertTitle>Member updated</AlertTitle>
            <AlertDescription>{workspaceSuccess}</AlertDescription>
          </Alert>
        ) : null}
        {workspaceError ? (
          <Alert>
            <NeoIcon name="attention" size={24} />
            <AlertTitle>Member action failed</AlertTitle>
            <AlertDescription>{workspaceError}</AlertDescription>
          </Alert>
        ) : null}
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Workspace members</h2>
            <p className="neo-section-subtitle">
              Add registered users to{" "}
              {activeWorkspace?.name || "an active workspace"} by email.
            </p>
          </div>
          <Badge>{members.length} members</Badge>
        </div>
        <div className="neo-metric-strip" aria-label="Member summary">
          <div>
            <span>Active workspace</span>
            <strong>{activeWorkspace ? "1" : "0"}</strong>
          </div>
          <div>
            <span>Owners</span>
            <strong>{ownerCount}</strong>
          </div>
          <div>
            <span>Members</span>
            <strong>{members.length}</strong>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Email invite</CardTitle>
              <CardDescription>
                Owners can record an email invite and notify registered users.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeWorkspace ? (
                <form action={createWorkspaceInvite} className="grid gap-4">
                  <input
                    type="hidden"
                    name="workspaceId"
                    value={activeWorkspace.id}
                  />
                  <div className="neo-workspace-focus">
                    <div>
                      <span>Adding to</span>
                      <strong>{activeWorkspace.name}</strong>
                    </div>
                    <Badge>{activeWorkspace.role}</Badge>
                    <p>
                      {canAddMembers
                        ? "Registered users also receive an in-app notification."
                        : "Ask an owner to add members to this workspace."}
                    </p>
                  </div>
                  <label className="neo-field-label">
                    <span>Invite email</span>
                    <Input
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      disabled={!canAddMembers}
                      placeholder="teammate@example.com"
                    />
                    <small>The user must have signed in once so their profile exists.</small>
                  </label>
                  <Button type="submit" disabled={!canAddMembers}>
                    <NeoIcon name="mail" size={20} /> Send invite
                  </Button>
                  {!canAddMembers ? (
                    <p className="text-sm">
                      Only workspace owners can add members.
                    </p>
                  ) : null}
                </form>
              ) : (
                <div className="neo-empty-state">
                  <NeoIcon name="folder" size={32} />
                  <div>
                    <h3>No active workspace</h3>
                    <p>Create a workspace in Settings before adding members.</p>
                  </div>
                  <Button asChild>
                    <Link href="/settings">
                      <NeoIcon name="add" size={18} /> Create workspace
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="neo-panel-large">
            <CardHeader>
              <CardTitle>
                {activeWorkspace?.name || "No workspace selected"}
              </CardTitle>
              <CardDescription>
                Membership is scoped to the active workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {members.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div className="neo-member-cell">
                            <Avatar>
                              <AvatarFallback>
                                {getInitials(
                                  member.profile.fullName ||
                                    member.profile.email,
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="neo-table-primary">
                                {member.profile.fullName ||
                                  member.profile.email}
                              </span>
                              <span className="neo-table-secondary">
                                Joined {new Date(member.joinedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{member.profile.email}</TableCell>
                        <TableCell>
                          <Badge>{member.role}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="neo-empty-state">
                  <NeoIcon name="apps" size={32} />
                  <div>
                    <h3>No members listed</h3>
                    <p>
                      Members appear here after the owner adds registered users.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Invites and notifications</h2>
            <p className="neo-section-subtitle">
              Durable invite records and in-app notifications for the active workspace.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Email invites</CardTitle>
              <CardDescription>Pending and historical workspace invites.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {invites.length > 0 ? invites.map((invite) => (
                <div className="neo-workspace-focus" key={invite.id}>
                  <div>
                    <span>{invite.status}</span>
                    <strong>{invite.email}</strong>
                    <p>Invited by {invite.invitedBy.fullName || invite.invitedBy.email}</p>
                  </div>
                  <Badge>{new Date(invite.createdAt).toLocaleDateString()}</Badge>
                </div>
              )) : (
                <p className="neo-muted-copy">No invites have been recorded yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Recent in-app updates for you.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {notifications.length > 0 ? notifications.map((notification) => (
                <div className="neo-workspace-focus" key={notification.id}>
                  <div>
                    <span>{notification.readAt ? "Read" : "Unread"}</span>
                    <strong>{notification.title}</strong>
                    <p>{notification.body}</p>
                  </div>
                  <Badge>{new Date(notification.createdAt).toLocaleDateString()}</Badge>
                </div>
              )) : (
                <p className="neo-muted-copy">No notifications yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Team pulse</h2>
            <p className="neo-section-subtitle">
              Signal cards that highlight handoffs and coverage.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          {teamSignals.map((signal) => (
            <Card key={signal.label}>
              <CardHeader>
                <CardTitle>{signal.label}</CardTitle>
                <CardDescription>{signal.detail}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="neo-stat-value">{signal.value}</p>
              </CardContent>
            </Card>
          ))}
          <Card>
            <CardHeader>
              <CardTitle>Capacity meter</CardTitle>
              <CardDescription>
                Live read on workload across teams.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={72} className="mt-2" />
              <p className="mt-3 text-sm">72% of planned work assigned.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Active members</h2>
            <p className="neo-section-subtitle">
              Sample focus cards for today.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          {teamMembers.map((member) => (
            <Card key={member.name}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div>{member.name}</div>
                    <p className="text-sm text-foreground/70">{member.role}</p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Badge>{member.status}</Badge>
                <p className="text-sm">Focus: {member.focus}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Notes and alerts</h2>
            <p className="neo-section-subtitle">
              Brief updates to keep leadership aligned.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Team notes</CardTitle>
              <CardDescription>
                Accordion and collapsible surfaces.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Accordion type="single" collapsible>
                <AccordionItem value="handoffs">
                  <AccordionTrigger>Handoffs</AccordionTrigger>
                  <AccordionContent>
                    Two finance handoffs need reviewer assignment.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="risks">
                  <AccordionTrigger>Risks</AccordionTrigger>
                  <AccordionContent>
                    Inventory sync is waiting on a database role check.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              <Collapsible open={panelOpen} onOpenChange={setPanelOpen}>
                <CollapsibleTrigger asChild>
                  <Button variant="neutral">Toggle system panel</Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 rounded-base border-2 border-border bg-secondary-background p-4">
                  <div className="mb-3 flex items-center gap-2 font-heading">
                    <NeoIcon name="attention" size={20} /> Notification preview
                  </div>
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-2 h-4 w-1/2" />
                </CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Message queue</CardTitle>
              <CardDescription>
                Quick replies waiting for action.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {[
                "Approve new vendor",
                "Confirm Friday coverage",
                "Share sprint recap",
              ].map((message) => (
                <div
                  key={message}
                  className="flex flex-col items-stretch gap-3 rounded-base border-2 border-border bg-secondary-background p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-sm">{message}</span>
                  <Button
                    size="sm"
                    variant="neutral"
                    className="sm:w-auto"
                    onClick={showProductionPlaceholder}
                  >
                    <NeoIcon name="message" size={18} /> Reply
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
