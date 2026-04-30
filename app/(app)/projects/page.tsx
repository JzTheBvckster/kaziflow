import ProjectsView from "@/src/features/dashboard/views/ProjectsView";
import { listActiveWorkspaceProjects } from "@/src/features/projects/actions";

type ProjectsPageProps = {
  searchParams?: Promise<{
    projectSuccess?: string;
    projectError?: string;
  }>;
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const [query, projectList] = await Promise.all([
    searchParams,
    listActiveWorkspaceProjects(),
  ]);

  return (
    <ProjectsView
      projects={projectList.projects}
      hasActiveWorkspace={projectList.hasActiveWorkspace}
      canManageProjects={projectList.canManageProjects}
      canDeleteProjects={projectList.canDeleteProjects}
      projectSuccess={normalizeFeedback(query?.projectSuccess)}
      projectError={normalizeFeedback(query?.projectError)}
    />
  );
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
