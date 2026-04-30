"use client";

import Link from "next/link";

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
import { Textarea } from "@/src/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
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
  projectSuccess?: string;
  projectError?: string;
};

export default function ProjectsView({
  projects,
  hasActiveWorkspace,
  canManageProjects,
  projectSuccess,
  projectError,
}: ProjectsViewProps) {
  const totalTasks = projects.reduce((total, project) => total + project.taskCount, 0);

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">Project control</Badge>
          <h1>Projects</h1>
          <p>
            Create, review, edit, and archive active-workspace projects without
            leaving the operating view.
          </p>
        </div>
        <div className="neo-hero-actions">
          <CreateProjectDialog
            hasActiveWorkspace={hasActiveWorkspace}
            canManageProjects={canManageProjects}
          />
        </div>
      </section>

      {projectSuccess ? (
        <Alert>
          <NeoIcon name="check" size={24} />
          <AlertTitle>Project updated</AlertTitle>
          <AlertDescription>{projectSuccess}</AlertDescription>
        </Alert>
      ) : null}

      {projectError ? (
        <Alert>
          <NeoIcon name="attention" size={24} />
          <AlertTitle>Project needs attention</AlertTitle>
          <AlertDescription>{projectError}</AlertDescription>
        </Alert>
      ) : null}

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

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Project List</h2>
            <p className="neo-section-subtitle">
              Active projects in the selected workspace.
            </p>
          </div>
        </div>

        {projects.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Workspace projects</CardTitle>
              <CardDescription>
                Open a project for details. Workspace owners can update or archive.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary-background text-foreground">
                    <TableHead className="text-foreground">Project</TableHead>
                    <TableHead className="text-foreground">Tasks</TableHead>
                    <TableHead className="text-foreground">Updated</TableHead>
                    <TableHead className="text-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow
                      key={project.id}
                      className="bg-secondary-background text-foreground"
                    >
                      <TableCell>
                        <span className="neo-table-primary">{project.title}</span>
                        <span className="neo-table-secondary">
                          {project.description || "No description yet."}
                        </span>
                      </TableCell>
                      <TableCell>{project.taskCount}</TableCell>
                      <TableCell>{formatDate(project.updatedAt)}</TableCell>
                      <TableCell>
                        <div className="neo-project-actions">
                          <Button asChild size="sm">
                            <Link href={`/projects/${project.id}`}>View</Link>
                          </Button>
                          {canManageProjects ? (
                            <>
                              <EditProjectDialog project={project} />
                              <ArchiveProjectDialog project={project} />
                            </>
                          ) : (
                            <Badge>Read only</Badge>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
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
              <CreateProjectDialog
                hasActiveWorkspace={hasActiveWorkspace}
                canManageProjects={canManageProjects}
              />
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
    return (
      <Button type="button" variant="neutral" disabled>
        Owner only
      </Button>
    );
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
            <Button type="submit">
              <NeoIcon name="add" size={18} /> Create project
            </Button>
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
            <Button type="submit">
              <NeoIcon name="check" size={18} /> Save changes
            </Button>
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
            <Button type="submit" variant="neutral">
              <NeoIcon name="delete" size={18} /> Archive project
            </Button>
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
          placeholder="Client onboarding"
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
          placeholder="What this project owns and why it matters."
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
