# KaziFlow

KaziFlow is now a Next.js App Router project with Supabase authentication, Supabase PostgreSQL via Prisma, Tailwind CSS, and a shadcn/ui setup.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Fill in your Supabase project URL, anon key, pooled `DATABASE_URL`, and direct `DIRECT_URL`.
3. In Supabase Auth, add `http://localhost:3000/auth/callback` as an allowed redirect URL.
4. Generate Prisma Client:

```bash
pnpm prisma:generate
```

5. Run your first migration after the Supabase database URL is configured:

```bash
pnpm prisma:migrate
```

6. Start the app:

```bash
pnpm dev
```

## Scripts

- `pnpm dev` starts Next.js locally.
- `pnpm build` creates a production build.
- `pnpm lint` runs Next.js ESLint checks.
- `pnpm prisma:generate` regenerates Prisma Client.
- `pnpm prisma:migrate` creates and applies a development migration.
