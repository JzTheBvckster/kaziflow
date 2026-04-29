import type { FormEvent } from "react";
import { EmptyState, Panel, ProjectCard, ProjectForm } from "../components";
import type { Member, Priority } from "../components";

type Project = {
  id: string;
  title: string;
  owner: string;
  dueDate: string;
  progress: number;
  status: string;
  priority: Priority;
};

type ProjectsPageProps = {
  projects: Project[];
  members: Member[];
  onNavigate: (href: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function ProjectsPage({
  projects,
  members,
  onNavigate,
  onSubmit,
}: ProjectsPageProps) {
  const memberOptions = members.map((member) => ({
    label: member.name,
    value: member.name.toLowerCase(),
  }));

  return (
    <div className="page-stack">
      <section className="page-hero">
        <p className="eyebrow">Projects</p>
        <h1>Project launch board</h1>
        <p>
          Track milestones, risk, owners, and delivery momentum from one bright
          board.
        </p>
      </section>

      <section className="project-grid">
        {projects.map((project) => (
          <button
            className="project-link"
            type="button"
            onClick={() => onNavigate(`/projects/${project.id}`)}
            key={project.id}
          >
            <ProjectCard
              title={project.title}
              owner={project.owner}
              dueDate={project.dueDate}
              progress={project.progress}
              status={project.status}
              priority={project.priority}
            />
          </button>
        ))}
      </section>

      <Panel eyebrow="Pipeline" title="Next launch lane">
        <EmptyState
          title="No unsorted projects"
          message="Every active project has an owner, a lane, and a next milestone."
          actionLabel="Add project"
        />
      </Panel>

      <Panel eyebrow="Create" title="Project form">
        <ProjectForm members={memberOptions} onSubmit={onSubmit} />
      </Panel>
    </div>
  );
}
