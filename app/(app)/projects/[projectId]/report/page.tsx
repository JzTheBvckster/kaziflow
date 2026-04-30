import { notFound } from "next/navigation";

import { ProjectReportPrintButton } from "@/src/features/projects/ProjectReportPrintButton";
import { getProjectDetails } from "@/src/features/projects/actions";

type ProjectReportPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function ProjectReportPage({ params }: ProjectReportPageProps) {
  const { projectId } = await params;
  const project = await getProjectDetails(projectId);

  if (!project) {
    notFound();
  }

  return (
    <main className="neo-page">
      <section className="neo-hero">
        <div>
          <h1>{project.title} Report</h1>
          <p>{project.description || "No project description."}</p>
        </div>
        <ProjectReportPrintButton />
      </section>
      <section className="neo-section">
        <div className="neo-metric-strip">
          <div>
            <span>Total tasks</span>
            <strong>{project.taskCount}</strong>
          </div>
          <div>
            <span>Completed</span>
            <strong>{project.tasks.filter((task) => task.status === "DONE").length}</strong>
          </div>
          <div>
            <span>Tracked</span>
            <strong>{project.tasks.reduce((total, task) => total + task.totalMinutes, 0)}m</strong>
          </div>
        </div>
      </section>
      <section className="neo-section">
        <h2 className="neo-section-title">Tasks</h2>
        <div className="neo-task-list">
          {project.tasks.map((task) => (
            <article className="neo-task-card" key={task.id}>
              <h3>{task.title}</h3>
              <p>{task.description || "No description."}</p>
              <p>
                {task.status} · {task.priority} · {task.assignee?.fullName || task.assignee?.email || "Unassigned"}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
