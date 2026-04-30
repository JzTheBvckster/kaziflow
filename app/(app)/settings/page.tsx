import SettingsView from "@/src/features/dashboard/views/SettingsView";
import {
  getActiveWorkspaceNotifications,
  getActiveWorkspaceTemplates,
  getWorkspaceContext,
} from "@/src/features/workspaces/actions";

type SettingsPageProps = {
  searchParams?: Promise<{
    workspaceSuccess?: string;
    workspaceError?: string;
  }>;
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const [query, workspaceContext, templates, notifications] = await Promise.all([
    searchParams,
    getWorkspaceContext(),
    getActiveWorkspaceTemplates(),
    getActiveWorkspaceNotifications(),
  ]);

  return (
    <SettingsView
      workspaceContext={workspaceContext}
      templates={templates}
      notifications={notifications}
      workspaceSuccess={normalizeFeedback(query?.workspaceSuccess)}
      workspaceError={normalizeFeedback(query?.workspaceError)}
    />
  );
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
