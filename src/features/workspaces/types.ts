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

export type WorkspaceContext = {
  activeWorkspace: WorkspaceSummary | null;
  workspaces: WorkspaceSummary[];
};
