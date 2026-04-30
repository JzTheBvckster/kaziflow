export type ProjectSummary = {
  id: string;
  title: string;
  description: string | null;
  taskCount: number;
  createdAt: string;
  updatedAt: string;
};

export type ProjectListState = {
  projects: ProjectSummary[];
  hasActiveWorkspace: boolean;
  canManageProjects: boolean;
};

export type ProjectDetails = ProjectSummary & {
  canManageProject: boolean;
  workspace: {
    id: string;
    name: string;
    slug: string;
  };
  tasks: Array<{
    id: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    dueDate: string | null;
    assignee: {
      id: string;
      email: string;
      fullName: string | null;
      avatarUrl: string | null;
    } | null;
  }>;
};
