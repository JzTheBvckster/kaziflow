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

export type TaskStatusValue =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "BLOCKED"
  | "DONE";

export type TaskPriorityValue = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export const taskStatusOptions: Array<{
  value: TaskStatusValue;
  label: string;
}> = [
  { value: "TODO", label: "Todo" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "BLOCKED", label: "Blocked" },
  { value: "DONE", label: "Done" },
];

export const taskPriorityOptions: Array<{
  value: TaskPriorityValue;
  label: string;
}> = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export type ProjectTaskSummary = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatusValue;
  priority: TaskPriorityValue;
  dueDate: string | null;
  updatedAt: string;
  assignee: {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
  } | null;
};

export type ProjectMemberOption = {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
};

export type ProjectTaskFilters = {
  status?: TaskStatusValue;
  assigneeId?: string;
};

export type ProjectDetails = ProjectSummary & {
  canManageProject: boolean;
  canManageTasks: boolean;
  taskFilters: ProjectTaskFilters;
  workspace: {
    id: string;
    name: string;
    slug: string;
  };
  members: ProjectMemberOption[];
  tasks: ProjectTaskSummary[];
};
