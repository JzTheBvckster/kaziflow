# KaziFlow

KaziFlow is a Next.js App Router dashboard for team operations: authenticated workspaces, member access, project/task surfaces, and a polished neobrutalist UI for tracking work.

## Current Status

The app currently has working authentication, profile sync, workspace creation, active workspace switching, workspace listing, and manual member adds for registered users. Project/task screens are present as UI surfaces with demo data and production placeholders where persistence is not wired yet.

## Features

- Supabase email/password and OAuth callback flow.
- Prisma-backed profile sync after login, registration, and OAuth.
- Workspace creation with the creator added as `owner`.
- Authenticated user workspace listing.
- Active workspace switching with an httpOnly cookie.
- Manual member adds by email for workspace owners.
- Owner/member role display in the workspace UI.
- Responsive app shell with mobile sidebar behavior.
- Dashboard, Projects, Team, and Settings pages with shadcn/Radix UI components.
- Theme and palette controls for the dashboard experience.

## Tech Stack

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS 4
- shadcn/Radix UI primitives
- Supabase Auth
- Supabase PostgreSQL
- Prisma 7 with `@prisma/adapter-pg`
- Zod for server-action input validation
- Recharts for dashboard chart surfaces

## Quick Start

1. Install dependencies:

```bash
pnpm install
```

2. Copy the environment template:

```bash
Copy-Item .env.example .env.local
```

3. Fill in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `DATABASE_URL`
- `DIRECT_URL`

4. In Supabase Auth, allow the local callback URL:

```text
http://localhost:3000/auth/callback
```

5. Generate Prisma Client:

```bash
pnpm prisma:generate
```

6. Apply database migrations when your database URL is configured:

```bash
pnpm prisma:migrate
```

7. Start the dev server:

```bash
pnpm dev
```

The default local app URL is `http://localhost:3000`.

## Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js dev server |
| `pnpm build` | Generate Prisma Client and build for production |
| `pnpm lint` | Run Next.js ESLint checks |
| `pnpm start` | Start the production server after a build |
| `pnpm prisma:generate` | Regenerate Prisma Client |
| `pnpm prisma:migrate` | Create and apply a development migration |
| `pnpm prisma:deploy` | Apply committed migrations in production |

## Deployment Notes

Before deploying a version that uses Prisma models, make sure the target database has the committed migrations applied:

```bash
pnpm prisma:deploy
```

On Vercel, run this against the production Supabase database before or during deployment. The app expects the initial migration in `prisma/migrations/20260430061000_initial_schema` to have created `Profile`, `Workspace`, `WorkspaceMember`, `Project`, and `Task`. If those tables are missing, Prisma will raise `P2021` errors such as `The table public.Profile does not exist`.

## Architecture

```text
app/
  (app)/                 Authenticated dashboard routes
  auth/                  Supabase OAuth routes
  login, register        Public auth pages
src/
  components/ui/         shadcn/Radix component layer
  features/auth/         Auth server actions and auth UI
  features/dashboard/    App shell, navigation, dashboard views, theme
  features/workspaces/   Workspace server actions and shared types
  lib/supabase/          Supabase browser/server/middleware clients
  lib/prisma.ts          Prisma client setup
prisma/
  schema.prisma          Profile, Workspace, WorkspaceMember, Project, Task
```

Workspace authorization is enforced in server actions. The client can submit workspace IDs, but every mutation re-checks the authenticated user and membership/owner role on the server before writing.

## Workspace Model

- `Profile`: application profile keyed to the Supabase user id.
- `Workspace`: named workspace with unique slug.
- `WorkspaceMember`: join table with `owner` and `member` roles.
- `Project`: belongs to a workspace.
- `Task`: belongs to a project and can be assigned to a profile.

The active workspace is stored in the `kaziflow_active_workspace` httpOnly cookie. Switching workspaces only succeeds if the authenticated user is a member of the requested workspace.

## Security Notes

- Server actions call Supabase `getUser()` before protected work.
- Workspace inputs are validated with Zod.
- Prisma APIs are used for parameterized database access.
- Manual member adds require the current user to be an `owner`.
- Users can only be manually added after they have signed in once and have a profile.
- `skills-lock.json` is intentionally ignored and should not be committed.
- Keep `.env.local` private; only `.env.example` belongs in Git.

## Product Gaps

- Project and task persistence beyond the Prisma schema.
- Invite flow for users who have not signed in yet.
- Member removal and role changes.
- Workspace rename/archive flows.
- Realtime updates.
- Notifications.
- File uploads.
- Production monitoring and audit logging.
