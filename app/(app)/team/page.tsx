import TeamView from "@/src/features/dashboard/views/TeamView";
import {
  getActiveWorkspaceMembers,
  getActiveWorkspaceInvites,
  getActiveWorkspaceNotifications,
  getWorkspaceContext,
} from "@/src/features/workspaces/actions";

type TeamPageProps = {
  searchParams?: Promise<{
    workspaceSuccess?: string;
    workspaceError?: string;
  }>;
};

export default async function TeamPage({ searchParams }: TeamPageProps) {
  const [query, workspaceContext, members, invites, notifications] = await Promise.all([
    searchParams,
    getWorkspaceContext(),
    getActiveWorkspaceMembers(),
    getActiveWorkspaceInvites(),
    getActiveWorkspaceNotifications(),
  ]);

  return (
    <TeamView
      workspaceContext={workspaceContext}
      members={members}
      invites={invites}
      notifications={notifications}
      workspaceSuccess={normalizeFeedback(query?.workspaceSuccess)}
      workspaceError={normalizeFeedback(query?.workspaceError)}
    />
  );
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
