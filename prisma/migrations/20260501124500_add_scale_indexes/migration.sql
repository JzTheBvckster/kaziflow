-- Add indexes for common workspace, project, and task access patterns.
CREATE INDEX IF NOT EXISTS "Profile_updatedAt_idx" ON "Profile" ("updatedAt");
CREATE INDEX IF NOT EXISTS "WorkspaceMember_workspaceId_role_idx" ON "WorkspaceMember" ("workspaceId", "role");
CREATE INDEX IF NOT EXISTS "Project_workspaceId_archivedAt_updatedAt_idx" ON "Project" ("workspaceId", "archivedAt", "updatedAt");
CREATE INDEX IF NOT EXISTS "Task_projectId_status_updatedAt_idx" ON "Task" ("projectId", "status", "updatedAt");
CREATE INDEX IF NOT EXISTS "Task_projectId_assigneeId_updatedAt_idx" ON "Task" ("projectId", "assigneeId", "updatedAt");
CREATE INDEX IF NOT EXISTS "Task_projectId_dueDate_idx" ON "Task" ("projectId", "dueDate");
CREATE INDEX IF NOT EXISTS "Task_assigneeId_status_idx" ON "Task" ("assigneeId", "status");
CREATE INDEX IF NOT EXISTS "TaskLabel_workspaceId_createdAt_idx" ON "TaskLabel" ("workspaceId", "createdAt");
