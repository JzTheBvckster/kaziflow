import Link from "next/link";
import { notFound } from "next/navigation";

import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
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
import { NeoIcon } from "@/src/components/ui/neo-icon";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { getProjectDetails } from "@/src/features/projects/actions";

type ProjectDetailsPageProps = {
  params: Promise<{
    projectId: string;
  }>;
  searchParams?: Promise<{
    projectSuccess?: string;
    projectError?: string;
  }>;
};

export default async function ProjectDetailsPage({
  params,
  searchParams,
}: ProjectDetailsPageProps) {
  const [routeParams, query] = await Promise.all([params, searchParams]);
  const project = await getProjectDetails(routeParams.projectId);

  if (!project) {
    notFound();
  }

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">{project.workspace.name}</Badge>
          <h1>{project.title}</h1>
          <p>{project.description || "No description has been added yet."}</p>
        </div>
        <div className="neo-hero-actions">
          <Button asChild variant="neutral">
            <Link href="/projects">
              <NeoIcon name="leftArrow" size={20} /> Back to projects
            </Link>
          </Button>
        </div>
      </section>

      {query?.projectSuccess ? (
        <Alert>
          <NeoIcon name="check" size={24} />
          <AlertTitle>Project updated</AlertTitle>
          <AlertDescription>
            {normalizeFeedback(query.projectSuccess)}
          </AlertDescription>
        </Alert>
      ) : null}

      {query?.projectError ? (
        <Alert>
          <NeoIcon name="attention" size={24} />
          <AlertTitle>Project needs attention</AlertTitle>
          <AlertDescription>
            {normalizeFeedback(query.projectError)}
          </AlertDescription>
        </Alert>
      ) : null}

      <section className="neo-section">
        <div className="neo-metric-strip">
          <div>
            <span>Tasks</span>
            <strong>{project.taskCount}</strong>
          </div>
          <div>
            <span>Created</span>
            <strong>{formatShortDate(project.createdAt)}</strong>
          </div>
          <div>
            <span>Updated</span>
            <strong>{formatShortDate(project.updatedAt)}</strong>
          </div>
        </div>
      </section>

      <section className="neo-section">
        <Card>
          <CardHeader>
            <CardTitle>Project details</CardTitle>
            <CardDescription>
              Workspace scope and project metadata.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="neo-workspace-focus">
              <div>
                <span>Workspace</span>
                <strong>{project.workspace.name}</strong>
                <p>/{project.workspace.slug}</p>
              </div>
            </div>
            <div className="neo-workspace-focus">
              <div>
                <span>Description</span>
                <strong>{project.description || "No description"}</strong>
              </div>
            </div>
            <div className="neo-workspace-focus">
              <div>
                <span>Access</span>
                <strong>
                  {project.canManageProject ? "Owner controls" : "Read only"}
                </strong>
                <p>
                  {project.canManageProject
                    ? "You can edit or archive this project from the project list."
                    : "Ask a workspace owner to update this project."}
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button asChild>
              <Link href="/projects">Manage project list</Link>
            </Button>
          </CardFooter>
        </Card>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Project Tasks</h2>
            <p className="neo-section-subtitle">
              Tasks connected to this project
              {project.taskCount > project.tasks.length
                ? `, showing the latest ${project.tasks.length}.`
                : "."}
            </p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            {project.tasks.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary-background text-foreground">
                    <TableHead className="text-foreground">Task</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                    <TableHead className="text-foreground">Priority</TableHead>
                    <TableHead className="text-foreground">Assignee</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {project.tasks.map((task) => (
                    <TableRow
                      key={task.id}
                      className="bg-secondary-background text-foreground"
                    >
                      <TableCell>
                        <span className="neo-table-primary">{task.title}</span>
                        <span className="neo-table-secondary">
                          {task.description || "No task description."}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge>{formatEnum(task.status)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge>{formatEnum(task.priority)}</Badge>
                      </TableCell>
                      <TableCell>
                        {task.assignee?.fullName || task.assignee?.email || "Unassigned"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="neo-empty-state">
                <h3>No tasks yet</h3>
                <p>
                  Task creation is still handled outside this project detail
                  surface.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}

function formatEnum(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function normalizeFeedback(value: string) {
  return value.slice(0, 180);
}
