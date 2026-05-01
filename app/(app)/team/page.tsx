import TeamView from "@/src/features/dashboard/views/TeamView";
import { createClient } from "@/src/lib/supabase/server";
import {
  getActiveWorkspaceMembers,
  getActiveWorkspaceInvites,
  getActiveWorkspaceMemberWorkloads,
  getActiveWorkspaceNotifications,
  getWorkspaceContext,
  getWorkspaceInviteCandidates,
} from "@/src/features/workspaces/actions";

type TeamPageProps = {
  searchParams?: Promise<{
    workspaceSuccess?: string;
    workspaceError?: string;
  }>;
};

export default async function TeamPage({ searchParams }: TeamPageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [
    query,
    workspaceContext,
    members,
    invites,
    notifications,
    workloads,
    inviteCandidates,
  ] = await Promise.all([
    searchParams,
    getWorkspaceContext(),
    getActiveWorkspaceMembers(),
    getActiveWorkspaceInvites(),
    getActiveWorkspaceNotifications(),
    getActiveWorkspaceMemberWorkloads(),
    getWorkspaceInviteCandidates(),
  ]);

  return (
    <TeamView
      currentUserId={user?.id || ""}
      workspaceContext={workspaceContext}
      members={members}
      invites={invites}
      notifications={notifications}
      workloads={workloads}
      inviteCandidates={inviteCandidates}
      workspaceSuccess={normalizeFeedback(query?.workspaceSuccess)}
      workspaceError={normalizeFeedback(query?.workspaceError)}
    />
  );
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
