import SettingsView from "@/src/features/dashboard/views/SettingsView";
import { getWorkspaceContext } from "@/src/features/workspaces/actions";

type SettingsPageProps = {
  searchParams?: {
    workspaceSuccess?: string;
    workspaceError?: string;
  };
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const workspaceContext = await getWorkspaceContext();

  return (
    <SettingsView
      workspaceContext={workspaceContext}
      workspaceSuccess={searchParams?.workspaceSuccess}
      workspaceError={searchParams?.workspaceError}
    />
  );
}
