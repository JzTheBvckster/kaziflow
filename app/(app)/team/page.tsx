import TeamView from "@/src/features/dashboard/views/TeamView";
import {
  getActiveWorkspaceMembers,
  getWorkspaceContext,
} from "@/src/features/workspaces/actions";

type TeamPageProps = {
  searchParams?: {
    workspaceSuccess?: string;
    workspaceError?: string;
  };
};

export default async function TeamPage({ searchParams }: TeamPageProps) {
  const [workspaceContext, members] = await Promise.all([
    getWorkspaceContext(),
    getActiveWorkspaceMembers(),
  ]);

  return (
    <TeamView
      workspaceContext={workspaceContext}
      members={members}
      workspaceSuccess={searchParams?.workspaceSuccess}
      workspaceError={searchParams?.workspaceError}
    />
  );
}
