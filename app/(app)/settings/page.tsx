import SettingsView from "@/src/features/dashboard/views/SettingsView";
import { getWorkspaceContext } from "@/src/features/workspaces/actions";

type SettingsPageProps = {
  searchParams?: Promise<{
    workspaceSuccess?: string;
    workspaceError?: string;
  }>;
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const [query, workspaceContext] = await Promise.all([
    searchParams,
    getWorkspaceContext(),
  ]);

  return (
    <SettingsView
      workspaceContext={workspaceContext}
      workspaceSuccess={normalizeFeedback(query?.workspaceSuccess)}
      workspaceError={normalizeFeedback(query?.workspaceError)}
    />
  );
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
