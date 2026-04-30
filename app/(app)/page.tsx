import DashboardHome from "@/src/features/dashboard/views/DashboardHome";
import { getDashboardOverview } from "@/src/features/dashboard/actions";
import { getActiveWorkspaceNotifications } from "@/src/features/workspaces/actions";

export default async function DashboardPage() {
  const [overview, notifications] = await Promise.all([
    getDashboardOverview(),
    getActiveWorkspaceNotifications(),
  ]);

  return <DashboardHome overview={overview} notifications={notifications} />;
}
