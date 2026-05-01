import DashboardHome from "@/src/features/dashboard/views/DashboardHome";
import { getDashboardOverview } from "@/src/features/dashboard/actions";
import {
  getActiveWorkspaceNotifications,
  getWorkspaceContext,
} from "@/src/features/workspaces/actions";

export default async function DashboardPage() {
  const [overview, notifications, workspaceContext] = await Promise.all([
    getDashboardOverview(),
    getActiveWorkspaceNotifications(),
    getWorkspaceContext(),
  ]);

  return (
    <DashboardHome
      overview={overview}
      notifications={notifications}
      activeRole={workspaceContext.activeWorkspace?.role ?? null}
    />
  );
}
