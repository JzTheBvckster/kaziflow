export const workspaceRoles = [
  "owner",
  "admin",
  "manager",
  "member",
  "viewer",
] as const;

export type WorkspaceRole = (typeof workspaceRoles)[number];

export type WorkspaceAction =
  | "createWorkspace"
  | "inviteMembers"
  | "createProject"
  | "deleteProject"
  | "createTask"
  | "assignTask"
  | "updateOwnTask"
  | "comment"
  | "viewProject";

const permissions: Record<WorkspaceRole, Record<WorkspaceAction, boolean>> = {
  owner: {
    createWorkspace: true,
    inviteMembers: true,
    createProject: true,
    deleteProject: true,
    createTask: true,
    assignTask: true,
    updateOwnTask: true,
    comment: true,
    viewProject: true,
  },
  admin: {
    createWorkspace: false,
    inviteMembers: true,
    createProject: true,
    deleteProject: true,
    createTask: true,
    assignTask: true,
    updateOwnTask: true,
    comment: true,
    viewProject: true,
  },
  manager: {
    createWorkspace: false,
    inviteMembers: false,
    createProject: true,
    deleteProject: false,
    createTask: true,
    assignTask: true,
    updateOwnTask: true,
    comment: true,
    viewProject: true,
  },
  member: {
    createWorkspace: false,
    inviteMembers: false,
    createProject: false,
    deleteProject: false,
    createTask: false,
    assignTask: false,
    updateOwnTask: true,
    comment: true,
    viewProject: true,
  },
  viewer: {
    createWorkspace: false,
    inviteMembers: false,
    createProject: false,
    deleteProject: false,
    createTask: false,
    assignTask: false,
    updateOwnTask: false,
    comment: false,
    viewProject: true,
  },
};

export function normalizeWorkspaceRole(role?: string | null): WorkspaceRole {
  return workspaceRoles.includes(role as WorkspaceRole)
    ? (role as WorkspaceRole)
    : "member";
}

export function canWorkspace(role: string | null | undefined, action: WorkspaceAction) {
  return permissions[normalizeWorkspaceRole(role)][action];
}
