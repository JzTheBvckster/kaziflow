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
  canDeleteProjects: boolean;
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
  commentCount: number;
  totalMinutes: number;
  canUpdate: boolean;
  assignee: {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
  } | null;
  comments: ProjectTaskComment[];
  activities: ProjectTaskActivity[];
  attachments: ProjectTaskAttachment[];
  labels: ProjectTaskLabel[];
  timeEntries: ProjectTaskTimeEntry[];
};

export type ProjectTaskLabel = {
  id: string;
  name: string;
  color: string;
};

export type ProjectTaskAttachment = {
  id: string;
  name: string;
  url: string;
  createdAt: string;
};

export type ProjectTaskTimeEntry = {
  id: string;
  minutes: number;
  note: string | null;
  createdAt: string;
  author: {
    id: string;
    email: string;
    fullName: string | null;
  };
};

export type ProjectTaskComment = {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
  };
};

export type ProjectTaskActivityAction =
  | "TASK_CREATED"
  | "TASK_UPDATED"
  | "COMMENT_ADDED"
  | "ATTACHMENT_ADDED"
  | "LABEL_UPDATED"
  | "TIME_TRACKED"
  | "SUMMARY_GENERATED";

export type ProjectTaskActivity = {
  id: string;
  action: ProjectTaskActivityAction;
  summary: string;
  createdAt: string;
  task: {
    id: string;
    title: string;
  };
  actor: {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
  };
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
  canCreateTasks: boolean;
  canAssignTasks: boolean;
  canReviewTasks: boolean;
  canComment: boolean;
  canManageLabels: boolean;
  canCreateTemplates: boolean;
  requiresOwnerReview: boolean;
  taskFilters: ProjectTaskFilters;
  workspace: {
    id: string;
    name: string;
    slug: string;
  };
  members: ProjectMemberOption[];
  labels: ProjectTaskLabel[];
  tasks: ProjectTaskSummary[];
  recentActivity: ProjectTaskActivity[];
};
