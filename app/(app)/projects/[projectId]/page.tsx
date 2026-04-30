import { notFound } from "next/navigation";

import ProjectDetailsView from "@/src/features/dashboard/views/ProjectDetailsView";
import { getProjectDetails } from "@/src/features/projects/actions";

type ProjectDetailsPageProps = {
  params: Promise<{
    projectId: string;
  }>;
  searchParams?: Promise<{
    projectSuccess?: string;
    projectError?: string;
    status?: string;
    assignee?: string;
  }>;
};

export default async function ProjectDetailsPage({
  params,
  searchParams,
}: ProjectDetailsPageProps) {
  const [routeParams, query] = await Promise.all([params, searchParams]);
  const project = await getProjectDetails(routeParams.projectId, {
    status: query?.status,
    assigneeId: query?.assignee,
  });

  if (!project) {
    notFound();
  }

  return (
    <ProjectDetailsView
      project={project}
      projectSuccess={normalizeFeedback(query?.projectSuccess)}
      projectError={normalizeFeedback(query?.projectError)}
    />
  );
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
