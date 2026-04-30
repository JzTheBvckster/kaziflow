import TeamView from "@/src/features/dashboard/views/TeamView";
import {
  getActiveWorkspaceMembers,
  getWorkspaceContext,
} from "@/src/features/workspaces/actions";

type TeamPageProps = {
  searchParams?: Promise<{
    workspaceSuccess?: string;
    workspaceError?: string;
  }>;
};

export default async function TeamPage({ searchParams }: TeamPageProps) {
  const [query, workspaceContext, members] = await Promise.all([
    searchParams,
    getWorkspaceContext(),
    getActiveWorkspaceMembers(),
  ]);

  return (
    <TeamView
      workspaceContext={workspaceContext}
      members={members}
      workspaceSuccess={normalizeFeedback(query?.workspaceSuccess)}
      workspaceError={normalizeFeedback(query?.workspaceError)}
    />
  );
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
