"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatRoleLabel } from "@/src/lib/utils";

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
import { SubmitButton } from "@/src/components/ui/submit-button";
import { NeoIcon } from "@/src/components/ui/neo-icon";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Textarea } from "@/src/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

import {
  createWorkspaceInvite,
  markNotificationRead,
  respondToWorkspaceInvite,
  sendWorkspaceAnnouncement,
} from "@/src/features/workspaces/actions";
import { canWorkspace } from "@/src/features/workspaces/permissions";
import type {
  NotificationSummary,
  WorkspaceContext,
  WorkspaceInviteCandidate,
  WorkspaceInviteSummary,
  WorkspaceMemberSummary,
  WorkspaceMemberWorkload,
} from "@/src/features/workspaces/types";

type SortOption = "name" | "role" | "recent";
const assignableRoles = ["admin", "manager", "member", "viewer"] as const;

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}



function getMemberName(member: WorkspaceMemberSummary) {
  return member.profile.fullName || member.profile.email;
}

function TeamSignalCard({
  label,
  value,
  detail,
  href,
}: {
  label: string;
  value: number;
  detail: string;
  href?: string;
}) {
  const card = (
    <Card className={href ? "neo-signal-card h-full" : "h-full"}>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <CardDescription>{detail}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="neo-stat-value">{value}</p>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full"
        style={{ textDecoration: "none", color: "inherit" }}
        aria-label={`Open ${label.toLowerCase()}`}
      >
        {card}
      </Link>
    );
  }

  return card;
}

type TeamViewProps = {
  workspaceContext: WorkspaceContext;
  members: WorkspaceMemberSummary[];
  invites: WorkspaceInviteSummary[];
  notifications: NotificationSummary[];
  workloads: WorkspaceMemberWorkload[];
  inviteCandidates: WorkspaceInviteCandidate[];
  currentUserId: string;
  workspaceSuccess?: string;
  workspaceError?: string;
};

export default function TeamView({
  workspaceContext,
  members,
  invites,
  notifications,
  workloads,
  inviteCandidates,
  currentUserId,
  workspaceSuccess,
  workspaceError,
}: TeamViewProps) {
  const [panelOpen, setPanelOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] =
    useState<(typeof assignableRoles)[number]>("member");
  const [inviteSearch, setInviteSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const activeWorkspace = workspaceContext.activeWorkspace;
  const canAddMembers = canWorkspace(activeWorkspace?.role, "inviteMembers");
  const canSeeTeamOperations =
    canAddMembers || canWorkspace(activeWorkspace?.role, "assignTask");
  const ownerCount = members.filter((member) => member.role === "owner").length;
  const actionableInvites = notifications.filter(
    (item) => item.invite?.status === "pending",
  );
  const unreadNotifications = notifications.filter((item) => !item.readAt);
  const pendingInvites = invites.filter(
    (invite) => invite.status === "pending",
  );
  const openTaskCount = workloads.reduce(
    (total, member) => total + member.openTasks,
    0,
  );
  const overdueTaskCount = workloads.reduce(
    (total, member) => total + member.overdueTasks,
    0,
  );
  const assignedTaskCount = workloads.reduce(
    (total, member) => total + member.totalTasks,
    0,
  );
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const normalizedInviteSearch = inviteSearch.trim().toLowerCase();
  const collator = useMemo(
    () => new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }),
    [],
  );
  const roleCounts = useMemo(() => {
    return members.reduce<Record<string, number>>((acc, member) => {
      acc[member.role] = (acc[member.role] ?? 0) + 1;
      return acc;
    }, {});
  }, [members]);
  const roleOptions = useMemo(() => {
    const seen = new Set<string>();
    const options: string[] = [];

    members.forEach((member) => {
      if (!seen.has(member.role)) {
        seen.add(member.role);
        options.push(member.role);
      }
    });

    return options;
  }, [members]);
  const filteredMembers = useMemo(() => {
    let nextMembers = members;

    if (roleFilter !== "all") {
      nextMembers = nextMembers.filter((member) => member.role === roleFilter);
    }

    if (normalizedQuery) {
      nextMembers = nextMembers.filter((member) => {
        const haystack =
          `${member.profile.fullName ?? ""} ${member.profile.email ?? ""}`
            .trim()
            .toLowerCase();
        return haystack.includes(normalizedQuery);
      });
    }

    const sortedMembers = [...nextMembers];

    if (sortBy === "recent") {
      sortedMembers.sort(
        (a, b) => Date.parse(b.joinedAt) - Date.parse(a.joinedAt),
      );
    } else if (sortBy === "role") {
      sortedMembers.sort((a, b) => {
        const roleOrder = collator.compare(a.role, b.role);
        if (roleOrder !== 0) {
          return roleOrder;
        }

        return collator.compare(getMemberName(a), getMemberName(b));
      });
    } else {
      sortedMembers.sort((a, b) =>
        collator.compare(getMemberName(a), getMemberName(b)),
      );
    }

    return sortedMembers;
  }, [collator, members, normalizedQuery, roleFilter, sortBy]);
  const filteredWorkloads = useMemo(() => {
    if (!normalizedQuery) {
      return workloads;
    }

    return workloads.filter((member) => {
      const haystack = `${member.name} ${member.email ?? ""}`
        .trim()
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, workloads]);
  const isFiltering = normalizedQuery.length > 0 || roleFilter !== "all";
  const memberCountLabel = isFiltering
    ? `${filteredMembers.length} of ${members.length}`
    : `${members.length}`;
  const visibleInviteCandidates = inviteCandidates
    .filter((candidate) => {
      if (!normalizedInviteSearch) {
        return true;
      }

      return (
        candidate.email.toLowerCase().includes(normalizedInviteSearch) ||
        candidate.fullName?.toLowerCase().includes(normalizedInviteSearch)
      );
    })
    .slice(0, 8);
  const completionRate =
    assignedTaskCount > 0
      ? Math.round(
          (workloads.reduce(
            (total, member) => total + member.completedTasks,
            0,
          ) /
            assignedTaskCount) *
            100,
        )
      : 0;

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">Team Management</Badge>
          <h1>Team</h1>
          <p>Manage members, track workload, and keep ownership visible.</p>
        </div>
        <div className="neo-hero-actions">
          {actionableInvites.length + unreadNotifications.length > 0 && (
            <Button asChild>
              <a href="#team-notifications">
                <NeoIcon name="message" size={20} />{" "}
                {actionableInvites.length + unreadNotifications.length}
              </a>
            </Button>
          )}
          <Button asChild variant="neutral">
            <Link href="/settings">
              <NeoIcon name="filters" size={20} /> Settings
            </Link>
          </Button>
        </div>
      </section>

      <section className="neo-section">
        {workspaceSuccess ? (
          <Alert className="animate-in fade-in zoom-in duration-300">
            <NeoIcon name="check" size={24} />
            <AlertTitle>Member updated</AlertTitle>
            <AlertDescription>{workspaceSuccess}</AlertDescription>
          </Alert>
        ) : null}
        {workspaceError ? (
          <Alert className="animate-in fade-in zoom-in duration-300 border-danger/50 bg-danger/10">
            <NeoIcon name="attention" size={24} className="text-danger" />
            <AlertTitle className="text-danger">Member action failed</AlertTitle>
            <AlertDescription>{workspaceError}</AlertDescription>
          </Alert>
        ) : null}
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Workspace members</h2>
            <p className="neo-section-subtitle">{memberCountLabel} members</p>
          </div>
          <Badge>{memberCountLabel} members</Badge>
        </div>
        {canSeeTeamOperations ? (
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
        ) : null}
        <div className="neo-grid">
          {canAddMembers ? (
            <Card>
              <CardHeader>
                <CardTitle>Email invite</CardTitle>
                <CardDescription>
                  Owners and admins can send an in-app invite that users accept
                  without email.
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
                          ? "Registered users receive an actionable in-app invite."
                          : "Ask an owner or admin to add members to this workspace."}
                      </p>
                    </div>
                    <label className="neo-field-label">
                      <span>Invite email</span>
                      <Input
                        name="email"
                        type="email"
                        value={inviteEmail}
                        onChange={(event) => setInviteEmail(event.target.value)}
                        required
                        maxLength={254}
                        disabled={!canAddMembers}
                        placeholder="teammate@example.com"
                      />
                      <small>
                        Pick a registered user below or enter their exact email.
                      </small>
                    </label>
                    <label className="neo-field-label">
                      <span>Role</span>
                      <Select
                        name="role"
                        value={inviteRole}
                        onValueChange={(value) =>
                          setInviteRole(
                            value as (typeof assignableRoles)[number],
                          )
                        }
                        disabled={!canAddMembers}
                      >
                        <SelectTrigger aria-label="Invite role">
                          <SelectValue placeholder="Role" />
                        </SelectTrigger>
                        <SelectContent>
                          {assignableRoles.map((role) => (
                            <SelectItem key={role} value={role}>
                              {formatRoleLabel(role)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    {canAddMembers ? (
                      <div className="neo-user-finder">
                        <label className="neo-field-label">
                          <span>Find people using KaziFlow</span>
                          <Input
                            value={inviteSearch}
                            onChange={(event) =>
                              setInviteSearch(event.target.value)
                            }
                            placeholder="Search name or email"
                          />
                        </label>
                        <div className="neo-user-results">
                          {visibleInviteCandidates.length > 0 ? (
                            visibleInviteCandidates.map((candidate) => (
                              <button
                                key={candidate.id}
                                type="button"
                                className="neo-user-result"
                                onClick={() => setInviteEmail(candidate.email)}
                              >
                                <Avatar>
                                  <AvatarFallback>
                                    {getInitials(
                                      candidate.fullName || candidate.email,
                                    )}
                                  </AvatarFallback>
                                </Avatar>
                                <span>
                                  <strong>
                                    {candidate.fullName || candidate.email}
                                  </strong>
                                  <small>{candidate.email}</small>
                                </span>
                                <Badge>Select</Badge>
                              </button>
                            ))
                          ) : (
                            <p className="neo-muted-copy">
                              {inviteCandidates.length > 0
                                ? "No registered users match that search."
                                : "No other registered users are available to invite yet."}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : null}
                    <SubmitButton
                      type="submit"
                      disabled={!canAddMembers}
                      pendingLabel="Sending…"
                    >
                      <NeoIcon name="mail" size={20} /> Send invite
                    </SubmitButton>
                    {!canAddMembers ? (
                      <p className="text-sm">
                        Only workspace owners and admins can add members.
                      </p>
                    ) : null}
                  </form>
                ) : (
                  <div className="neo-empty-state">
                    <NeoIcon name="folder" size={32} />
                    <div>
                      <h3>No active workspace</h3>
                      <p>
                        Create a workspace in Settings before adding members.
                      </p>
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
          ) : null}

          <Card className="neo-panel-large">
            <CardHeader>
              <CardTitle>
                {activeWorkspace?.name || "No workspace selected"}
              </CardTitle>
              <CardDescription>
                Membership is scoped to the active workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {members.length > 0 ? (
                <>
                  <div className="neo-member-filters">
                    <div className="neo-member-filter-row">
                      <label className="neo-field-label">
                        <span>Find members</span>
                        <Input
                          type="search"
                          value={searchQuery}
                          onChange={(event) =>
                            setSearchQuery(event.target.value)
                          }
                          placeholder="Search by name or email"
                          aria-label="Search workspace members"
                        />
                      </label>
                      <label className="neo-field-label">
                        <span>Role</span>
                        <Select
                          value={roleFilter}
                          onValueChange={setRoleFilter}
                        >
                          <SelectTrigger aria-label="Filter members by role">
                            <SelectValue placeholder="All roles" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">
                              All roles ({members.length})
                            </SelectItem>
                            {roleOptions.map((role) => (
                              <SelectItem key={role} value={role}>
                                {formatRoleLabel(role)} ({roleCounts[role] ?? 0}
                                )
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </label>
                      <label className="neo-field-label">
                        <span>Sort by</span>
                        <Select
                          value={sortBy}
                          onValueChange={(value) =>
                            setSortBy(value as SortOption)
                          }
                        >
                          <SelectTrigger aria-label="Sort members">
                            <SelectValue placeholder="Sort by" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="name">Name</SelectItem>
                            <SelectItem value="role">Role</SelectItem>
                            <SelectItem value="recent">Most recent</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                    </div>
                    <div className="neo-member-filter-meta">
                      <span>
                        Showing {filteredMembers.length} of {members.length}{" "}
                        members
                      </span>
                      {isFiltering ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="neutral"
                          onClick={() => {
                            setSearchQuery("");
                            setRoleFilter("all");
                          }}
                        >
                          Clear filters
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  {filteredMembers.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Member</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Role</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredMembers.map((member) => (
                          <TableRow
                            key={member.id}
                            className="hover:bg-muted cursor-pointer"
                            onClick={() => {
                              const el = document.getElementById(`workload-${member.profile.id}`);
                              if (el) {
                                el.scrollIntoView({ behavior: "smooth", block: "center" });
                                el.classList.add("neo-highlight-pulse");
                                setTimeout(() => el.classList.remove("neo-highlight-pulse"), 1500);
                              }
                            }}
                            role="link"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                const el = document.getElementById(`workload-${member.profile.id}`);
                                if (el) {
                                  el.scrollIntoView({ behavior: "smooth", block: "center" });
                                  el.classList.add("neo-highlight-pulse");
                                  setTimeout(() => el.classList.remove("neo-highlight-pulse"), 1500);
                                }
                              }
                            }}
                          >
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
                                <div className="flex-1">
                                  <div
                                    style={{
                                      display: "flex",
                                      gap: "0.5rem",
                                      alignItems: "center",
                                    }}
                                  >
                                    <span className="neo-table-primary">
                                      {member.profile.fullName ||
                                        member.profile.email}
                                    </span>
                                    {member.profile.id === currentUserId && (
                                      <Badge variant="neutral">You</Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {member.profile.email}
                            </TableCell>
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
                        <h3>No matches</h3>
                        <p>Try a different name, email, or role filter.</p>
                      </div>
                      {isFiltering ? (
                        <Button
                          type="button"
                          variant="neutral"
                          onClick={() => {
                            setSearchQuery("");
                            setRoleFilter("all");
                          }}
                        >
                          Clear filters
                        </Button>
                      ) : null}
                    </div>
                  )}
                </>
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
              Durable invite records and in-app notifications for the active
              workspace.
            </p>
          </div>
        </div>
        {actionableInvites.length > 0 ? (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle>Workspace invitations</CardTitle>
              <CardDescription>
                Accept or decline invites without leaving KaziFlow.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {actionableInvites.map((notification) => (
                <div className="neo-workspace-focus" key={notification.id}>
                  <div>
                    <span>Invite</span>
                    <strong>{notification.workspace.name}</strong>
                    <p>
                      {notification.invite?.invitedBy.fullName ||
                        notification.invite?.invitedBy.email}{" "}
                      invited {notification.invite?.email} as{" "}
                      {notification.invite?.role
                        ? formatRoleLabel(notification.invite.role)
                        : "Member"}
                      .
                    </p>
                  </div>
                  <div className="neo-invite-actions">
                    <form action={respondToWorkspaceInvite}>
                      <input
                        type="hidden"
                        name="inviteId"
                        value={notification.invite?.id || ""}
                      />
                      <input type="hidden" name="response" value="accepted" />
                      <input type="hidden" name="redirectPath" value="/team" />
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
                      <input type="hidden" name="redirectPath" value="/team" />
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
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}
        <div className="neo-grid">
          {canAddMembers ? (
            <Card>
              <CardHeader>
                <CardTitle>Team announcement</CardTitle>
                <CardDescription>
                  Send an in-app notification to every workspace member.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {activeWorkspace ? (
                  <form
                    action={sendWorkspaceAnnouncement}
                    className="grid gap-4"
                  >
                    <input
                      type="hidden"
                      name="workspaceId"
                      value={activeWorkspace.id}
                    />
                    <label className="neo-field-label">
                      <span>Title</span>
                      <Input
                        name="title"
                        maxLength={100}
                        placeholder="Friday coverage"
                        required
                        disabled={!canAddMembers}
                      />
                    </label>
                    <label className="neo-field-label">
                      <span>Message</span>
                      <Textarea
                        name="body"
                        maxLength={600}
                        placeholder="Share the update the team needs."
                        required
                        disabled={!canAddMembers}
                      />
                    </label>
                    <SubmitButton
                      type="submit"
                      disabled={!canAddMembers}
                      pendingLabel="Sending…"
                    >
                      <NeoIcon name="message" size={18} /> Send announcement
                    </SubmitButton>
                    {!canAddMembers ? (
                      <p className="text-sm">
                        Only workspace owners and admins can send announcements.
                      </p>
                    ) : null}
                  </form>
                ) : (
                  <p className="neo-muted-copy">
                    Create a workspace before sending announcements.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : null}
          {canAddMembers ? (
            <Card>
              <CardHeader>
                <CardTitle>Email invites</CardTitle>
                <CardDescription>
                  Pending and historical workspace invites.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {invites.length > 0 ? (
                  invites.map((invite) => (
                    <div className="neo-workspace-focus" key={invite.id}>
                      <div>
                        <span>{invite.status}</span>
                        <strong>{invite.email}</strong>
                        <p>
                          Invited by{" "}
                          {invite.invitedBy.fullName || invite.invitedBy.email}
                        </p>
                      </div>
                      <div className="grid gap-2">
                        <Badge>{formatRoleLabel(invite.role)}</Badge>
                        <Badge>
                          {new Date(invite.createdAt).toLocaleDateString()}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="neo-muted-copy">
                    No invites have been recorded yet.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : null}

          <Card id="team-notifications">
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Recent in-app updates for you.</CardDescription>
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
                      {notification.invite ? (
                        <p>Role: {formatRoleLabel(notification.invite.role)}</p>
                      ) : null}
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
                            <input
                              type="hidden"
                              name="response"
                              value="accepted"
                            />
                            <input
                              type="hidden"
                              name="redirectPath"
                              value="/team"
                            />
                            <SubmitButton
                              size="sm"
                              type="submit"
                              pendingLabel="Accepting…"
                            >
                              <NeoIcon name="check" size={16} /> Accept
                            </SubmitButton>
                          </form>
                          <form action={respondToWorkspaceInvite}>
                            <input
                              type="hidden"
                              name="inviteId"
                              value={notification.invite.id}
                            />
                            <input
                              type="hidden"
                              name="response"
                              value="declined"
                            />
                            <input
                              type="hidden"
                              name="redirectPath"
                              value="/team"
                            />
                            <SubmitButton
                              size="sm"
                              variant="neutral"
                              type="submit"
                              pendingLabel="Declining…"
                            >
                              Decline
                            </SubmitButton>
                          </form>
                        </div>
                      ) : !notification.readAt ? (
                        <form action={markNotificationRead}>
                          <input
                            type="hidden"
                            name="notificationId"
                            value={notification.id}
                          />
                          <input
                            type="hidden"
                            name="redirectPath"
                            value="/team"
                          />
                          <SubmitButton
                            size="sm"
                            variant="neutral"
                            type="submit"
                            pendingLabel="Marking…"
                          >
                            <NeoIcon name="check" size={16} /> Mark read
                          </SubmitButton>
                        </form>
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

      {canSeeTeamOperations ? (
        <>
          <section className="neo-section">
            <div className="neo-section-header">
              <div>
                <h2 className="neo-section-title">Team pulse</h2>
                <p className="neo-section-subtitle">
                  Live signals from invites, notifications, and assigned tasks.
                </p>
              </div>
            </div>
            <div className="neo-grid">
                <TeamSignalCard
                  label="Pending invites"
                  value={pendingInvites.length + actionableInvites.length}
                  detail="Sent records and invites waiting for your response"
                  href="/team#team-notifications"
                />
                <TeamSignalCard
                  label="Unread alerts"
                  value={unreadNotifications.length}
                  detail="Notifications waiting for you"
                  href="/team#team-notifications"
                />
                <TeamSignalCard
                  label="Open tasks"
                  value={openTaskCount}
                  detail="Assigned or unassigned active tasks"
                  href="/projects?view=open"
                />
                <TeamSignalCard
                  label="Overdue tasks"
                  value={overdueTaskCount}
                  detail="Open tasks past due date"
                  href="/projects?view=overdue"
                />
              <Card>
                <CardHeader>
                  <CardTitle>Capacity meter</CardTitle>
                  <CardDescription>
                    Completion across assigned workspace tasks.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Progress value={completionRate} className="mt-2" />
                  <p className="mt-3 text-sm">
                    {completionRate}% of tracked task work is complete.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="neo-section">
            <div className="neo-section-header">
              <div>
                <h2 className="neo-section-title">Active members</h2>
                <p className="neo-section-subtitle">
                  {normalizedQuery
                    ? "Filtered by the member search above."
                    : "Workload cards from the active workspace."}
                </p>
              </div>
            </div>
            {filteredWorkloads.length > 0 ? (
              <div className="neo-grid">
                {filteredWorkloads.map((member) => (
                  <Card key={member.profileId || "unassigned"} id={`workload-${member.profileId || "unassigned"}`} className="transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div>{member.name}</div>
                          <p className="text-sm text-foreground/70">
                            {member.email || "No assignee"}
                          </p>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                      <Badge>{member.openTasks} open</Badge>
                      <p className="text-sm">
                        {member.completedTasks} completed ·{" "}
                        {member.overdueTasks} overdue
                      </p>
                      <Progress
                        value={
                          member.totalTasks > 0
                            ? Math.round(
                                (member.completedTasks / member.totalTasks) *
                                  100,
                              )
                            : 0
                        }
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="neo-empty-state">
                    <NeoIcon name="apps" size={32} />
                    <div>
                      <h3>
                        {workloads.length > 0
                          ? "No matches"
                          : "No task load yet"}
                      </h3>
                      <p>
                        {workloads.length > 0
                          ? "Adjust the member search above to see workload cards."
                          : "Assign tasks to members to see their workload cards."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>
        </>
      ) : null}

      {canAddMembers ? (
        <section className="neo-section">
          <div className="neo-section-header">
            <div>
              <h2 className="neo-section-title">Notes and alerts</h2>
              <p className="neo-section-subtitle">
                Invite and notification details that need follow-up.
              </p>
            </div>
          </div>
          <div className="neo-grid">
            <Card>
              <CardHeader>
                <CardTitle>Follow-up notes</CardTitle>
                <CardDescription>
                  Generated from current workspace state.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <Accordion type="single" collapsible>
                  <AccordionItem value="handoffs">
                    <AccordionTrigger>Pending invites</AccordionTrigger>
                    <AccordionContent>
                      {pendingInvites.length > 0
                        ? `${pendingInvites.length} invite${pendingInvites.length === 1 ? "" : "s"} waiting: ${pendingInvites.map((invite) => invite.email).join(", ")}.`
                        : "No pending invites."}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="risks">
                    <AccordionTrigger>Workload risks</AccordionTrigger>
                    <AccordionContent>
                      {overdueTaskCount > 0
                        ? `${overdueTaskCount} overdue task${overdueTaskCount === 1 ? "" : "s"} need attention.`
                        : "No overdue team tasks in the active workspace."}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                <Collapsible open={panelOpen} onOpenChange={setPanelOpen}>
                  <CollapsibleTrigger asChild>
                    <Button variant="neutral">Toggle alert panel</Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3 rounded-base border-2 border-border bg-secondary-background p-4">
                    <div className="mb-3 flex items-center gap-2 font-heading">
                      <NeoIcon name="attention" size={20} /> Latest unread alert
                    </div>
                    {unreadNotifications[0] ? (
                      <div className="grid gap-2">
                        <strong>{unreadNotifications[0].title}</strong>
                        <p className="text-sm">{unreadNotifications[0].body}</p>
                      </div>
                    ) : (
                      <p className="text-sm">No unread alerts.</p>
                    )}
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notification queue</CardTitle>
                <CardDescription>
                  Mark alerts read when they are handled.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {unreadNotifications.length > 0 ? (
                  unreadNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="flex flex-col items-stretch gap-3 rounded-base border-2 border-border bg-secondary-background p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="text-sm">{notification.title}</span>
                      <form action={markNotificationRead}>
                        <input
                          type="hidden"
                          name="notificationId"
                          value={notification.id}
                        />
                        <input
                          type="hidden"
                          name="redirectPath"
                          value="/team"
                        />
                        <SubmitButton
                          size="sm"
                          variant="neutral"
                          className="sm:w-auto"
                          type="submit"
                          pendingLabel="Marking…"
                        >
                          <NeoIcon name="check" size={18} /> Mark read
                        </SubmitButton>
                      </form>
                    </div>
                  ))
                ) : (
                  <p className="neo-muted-copy">
                    No unread notification queue.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      ) : null}
    </>
  );
}
