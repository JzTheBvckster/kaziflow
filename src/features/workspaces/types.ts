export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  role: string;
  memberCount: number;
};

export type WorkspaceMemberSummary = {
  id: string;
  role: string;
  joinedAt: string;
  profile: {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
  };
};

export type WorkspaceMemberWorkload = {
  profileId: string | null;
  name: string;
  email: string | null;
  openTasks: number;
  completedTasks: number;
  overdueTasks: number;
  totalTasks: number;
};

export type WorkspaceInviteCandidate = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
};

export type WorkspaceInviteSummary = {
  id: string;
  email: string;
  status: string;
  role: string;
  createdAt: string;
  invitedBy: {
    email: string;
    fullName: string | null;
  };
};

export type NotificationSummary = {
  id: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
  workspace: {
    id: string;
    name: string;
  };
  invite: {
    id: string;
    email: string;
    status: string;
    role: string;
    invitedBy: {
      email: string;
      fullName: string | null;
    };
  } | null;
};

export type WorkspaceTemplateSummary = {
  id: string;
  name: string;
  description: string | null;
  taskCount: number;
  createdAt: string;
};

export type WorkspaceContext = {
  activeWorkspace: WorkspaceSummary | null;
  workspaces: WorkspaceSummary[];
};
