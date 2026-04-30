export type ThemeMode = "light" | "dark" | "system";
export type ThemePalette = "invincible" | "omniman" | "viltrumite" | "oliver";

export type DashboardMetricKey =
  | "totalProjects"
  | "openTasks"
  | "completedTasks"
  | "overdueTasks";

export type DashboardMetric = {
  key: DashboardMetricKey;
  label: string;
  value: number;
  detail: string;
};

export type DashboardBreakdownItem = {
  key: string;
  label: string;
  value: number;
};

export type DashboardMemberTaskItem = {
  memberId: string | null;
  name: string;
  email: string | null;
  openTasks: number;
  completedTasks: number;
  totalTasks: number;
};

export type DashboardOverview = {
  hasActiveWorkspace: boolean;
  workspaceName: string | null;
  metrics: DashboardMetric[];
  tasksByStatus: DashboardBreakdownItem[];
  tasksByPriority: DashboardBreakdownItem[];
  tasksPerMember: DashboardMemberTaskItem[];
};

export type UserThemePreference = {
  theme: ThemeMode;
  palette: ThemePalette;
};
