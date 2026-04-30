import DashboardHome from "@/src/features/dashboard/views/DashboardHome";
import { getDashboardOverview } from "@/src/features/dashboard/actions";

export default async function DashboardPage() {
  const overview = await getDashboardOverview();

  return <DashboardHome overview={overview} />;
}
