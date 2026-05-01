"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/components/ui/alert-dialog";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import { SubmitButton } from "@/src/components/ui/submit-button";
import { Textarea } from "@/src/components/ui/textarea";
import {
  archiveProject,
  createProject,
  updateProject,
} from "@/src/features/projects/actions";
import type { ProjectSummary } from "@/src/features/projects/types";

type ProjectsViewProps = {
  projects: ProjectSummary[];
  hasActiveWorkspace: boolean;
  canManageProjects: boolean;
  canDeleteProjects: boolean;
  projectSuccess?: string;
  projectError?: string;
};

export default function ProjectsView({
  projects,
  hasActiveWorkspace,
  canManageProjects,
  canDeleteProjects,
  projectSuccess,
  projectError,
}: ProjectsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "name" | "tasks">("recent");
  const totalTasks = projects.reduce((total, project) => total + project.taskCount, 0);
  const canSeeProjectSummary = canManageProjects || canDeleteProjects;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleProjects = useMemo(() => {
    const filteredProjects = normalizedQuery
      ? projects.filter((project) =>
          `${project.title} ${project.description || ""}`
            .toLowerCase()
            .includes(normalizedQuery),
        )
      : projects;

    return [...filteredProjects].sort((a, b) => {
      if (sortBy === "name") {
        return a.title.localeCompare(b.title);
      }

      if (sortBy === "tasks") {
        return b.taskCount - a.taskCount || a.title.localeCompare(b.title);
      }

      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    });
  }, [normalizedQuery, projects, sortBy]);

  return (
    <>
      <section className="neo-hero neo-project-hero">
        <div>
          <Badge className="mb-4">Project control</Badge>
          <h1>Projects</h1>
          <p>
            {canManageProjects
              ? "Create, review, edit, and archive active-workspace projects."
              : "Review active-workspace projects and open the work you can access."}
          </p>
        </div>
        {canManageProjects || !hasActiveWorkspace ? (
          <div className="neo-hero-actions">
            <CreateProjectDialog
              hasActiveWorkspace={hasActiveWorkspace}
              canManageProjects={canManageProjects}
            />
          </div>
        ) : null}
      </section>

      {projectSuccess ? (
        <Alert className="animate-in fade-in zoom-in duration-300">
          <NeoIcon name="check" size={24} />
          <AlertTitle>Project updated</AlertTitle>
          <AlertDescription>{projectSuccess}</AlertDescription>
        </Alert>
      ) : null}

      {projectError ? (
        <Alert className="animate-in fade-in zoom-in duration-300 border-danger/50 bg-danger/10">
          <NeoIcon name="attention" size={24} className="text-danger" />
          <AlertTitle className="text-danger">Project needs attention</AlertTitle>
          <AlertDescription>{projectError}</AlertDescription>
        </Alert>
      ) : null}

      {canSeeProjectSummary ? (
        <section className="neo-section">
          <div className="neo-metric-strip">
            <div>
              <span>Active projects</span>
              <strong>{projects.length}</strong>
            </div>
            <div>
              <span>Tracked tasks</span>
              <strong>{totalTasks}</strong>
            </div>
            <div>
              <span>Latest update</span>
              <strong>{projects[0] ? formatShortDate(projects[0].updatedAt) : "None"}</strong>
            </div>
          </div>
        </section>
      ) : null}

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Project List</h2>
            <p className="neo-section-subtitle">
              Active projects in the selected workspace.
            </p>
          </div>
          <Badge>{visibleProjects.length} shown</Badge>
        </div>

        {projects.length > 0 ? (
          <>
          <div className="neo-view-toolbar" aria-label="Project list controls">
            <label className="neo-field-label">
              <span>Find Project</span>
              <Input
                type="search"
                name="projectSearch"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search name or description…"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <label className="neo-field-label">
              <span>Sort</span>
              <select
                className="neo-native-select"
                name="projectSort"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as "recent" | "name" | "tasks")
                }
              >
                <option value="recent">Recently updated</option>
                <option value="name">Project name</option>
                <option value="tasks">Most tasks</option>
              </select>
            </label>
          </div>
          <div className="neo-project-card-grid">
            {visibleProjects.map((project) => (
              <article className="neo-project-card" key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="neo-project-card-main"
                  aria-label={`Open ${project.title}`}
                >
                  <div className="neo-project-card-header">
                    <div>
                      <h3>{project.title}</h3>
                      <p>{project.description || "No description yet."}</p>
                    </div>
                    <Badge className={project.taskCount > 0 ? "neo-count-badge" : ""}>
                      {project.taskCount} task{project.taskCount === 1 ? "" : "s"}
                    </Badge>
                  </div>
                  {canSeeProjectSummary ? (
                    <>
                    <div className="neo-project-card-signal">
                      <span>Updated {formatRelativeDate(project.updatedAt)}</span>
                      <span>{project.taskCount > 0 ? "Work in motion" : "Ready for tasks"}</span>
                    </div>
                    <div className="neo-project-card-meta">
                      <span>Updated {formatDate(project.updatedAt)}</span>
                      <span>Created {formatDate(project.createdAt)}</span>
                    </div>
                    </>
                  ) : null}
                </Link>
                <div className="neo-project-actions">
                  <Button asChild>
                    <Link href={`/projects/${project.id}`}>
                      <NeoIcon name="right" size={18} /> Open
                    </Link>
                  </Button>
                  {canManageProjects ? (
                    <>
                      <EditProjectDialog project={project} />
                    </>
                  ) : null}
                  {canDeleteProjects ? (
                    <ArchiveProjectDialog project={project} />
                  ) : null}
                </div>
              </article>
            ))}
          </div>
          {visibleProjects.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="neo-empty-state">
                  <NeoIcon name="filters" size={32} />
                  <div>
                    <h3>No matching projects</h3>
                    <p>Adjust the search to find a project in this workspace.</p>
                  </div>
                  <Button type="button" variant="neutral" onClick={() => setSearchQuery("")}>
                    Clear Search
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No projects yet</CardTitle>
              <CardDescription>
                {hasActiveWorkspace
                  ? "Create the first project for this workspace."
                  : "Create a workspace before adding projects."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                Projects collect the tasks, owners, and handoffs your workspace
                needs to keep visible.
              </p>
            </CardContent>
            <CardFooter>
              {canManageProjects || !hasActiveWorkspace ? (
                <CreateProjectDialog
                  hasActiveWorkspace={hasActiveWorkspace}
                  canManageProjects={canManageProjects}
                />
              ) : null}
            </CardFooter>
          </Card>
        )}
      </section>
    </>
  );
}

function CreateProjectDialog({
  hasActiveWorkspace,
  canManageProjects,
}: {
  hasActiveWorkspace: boolean;
  canManageProjects: boolean;
}) {
  if (!hasActiveWorkspace) {
    return (
      <Button asChild>
        <Link href="/settings">
          <NeoIcon name="add" size={20} /> Create workspace
        </Link>
      </Button>
    );
  }

  if (!canManageProjects) {
    return null;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <NeoIcon name="add" size={20} /> New project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={createProject} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Create project</DialogTitle>
            <DialogDescription>
              Add a project to the active workspace.
            </DialogDescription>
          </DialogHeader>
          <ProjectFields />
          <DialogFooter>
            <SubmitButton pendingLabel="Creating…">
              <NeoIcon name="add" size={18} /> Create project
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditProjectDialog({ project }: { project: ProjectSummary }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="neutral">
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={updateProject} className="grid gap-4">
          <input type="hidden" name="projectId" value={project.id} />
          <DialogHeader>
            <DialogTitle>Edit project</DialogTitle>
            <DialogDescription>
              Update the project name and description.
            </DialogDescription>
          </DialogHeader>
          <ProjectFields project={project} />
          <DialogFooter>
            <SubmitButton pendingLabel="Saving…">
              <NeoIcon name="check" size={18} /> Save changes
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ArchiveProjectDialog({ project }: { project: ProjectSummary }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" size="sm" variant="neutral">
          Archive
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive {project.title}?</AlertDialogTitle>
          <AlertDialogDescription>
            The project will leave the active list. Its tasks stay in the
            database with the archived project.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <form action={archiveProject}>
            <input type="hidden" name="projectId" value={project.id} />
            <SubmitButton variant="neutral" pendingLabel="Archiving…">
              <NeoIcon name="delete" size={18} /> Archive project
            </SubmitButton>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ProjectFields({ project }: { project?: ProjectSummary }) {
  return (
    <div className="grid gap-4">
      <div className="auth-field-group">
        <Label htmlFor={project ? `project-title-${project.id}` : "project-title"}>
          Project name
        </Label>
        <Input
          id={project ? `project-title-${project.id}` : "project-title"}
          name="title"
          defaultValue={project?.title}
          placeholder="Client onboarding…"
          autoComplete="off"
          required
          minLength={2}
          maxLength={120}
        />
      </div>
      <div className="auth-field-group">
        <Label
          htmlFor={
            project ? `project-description-${project.id}` : "project-description"
          }
        >
          Description
        </Label>
        <Textarea
          id={
            project ? `project-description-${project.id}` : "project-description"
          }
          name="description"
          defaultValue={project?.description || ""}
          placeholder="What this project owns and why it matters…"
          maxLength={600}
        />
      </div>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function formatRelativeDate(value: string) {
  const date = new Date(value);
  const today = new Date();
  const differenceInDays = Math.floor(
    (today.setHours(0, 0, 0, 0) - date.setHours(0, 0, 0, 0)) / 86_400_000,
  );

  if (differenceInDays <= 0) {
    return "today";
  }

  if (differenceInDays === 1) {
    return "yesterday";
  }

  return `${differenceInDays} days ago`;
}
