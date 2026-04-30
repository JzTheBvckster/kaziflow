ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "archivedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "Project_workspaceId_archivedAt_updatedAt_idx"
ON "Project"("workspaceId", "archivedAt", "updatedAt");

CREATE UNIQUE INDEX IF NOT EXISTS "Project_workspaceId_title_active_key"
ON "Project"("workspaceId", lower("title"))
WHERE "archivedAt" IS NULL;
