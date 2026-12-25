<p align="center"><a href="https://tabarro3.ma/" target="_blank"><img src="public/logo.svg" width="120" alt="tabarro3 logo"></a></p>

# tabarro3

A platform that raises awareness about blood donation in Morocco and connects donors with people in need. _tabarro3_ comes from the Arabic تبرع, "to donate".

## Features

- **Blood requests:** people post an urgent need. Donors can reveal the contact phone number, subject to rate limits.
- **Campaigns:** organizations create donation campaigns and donors sign up, with or without an account.
- **Dashboards** for admins and organizations: participants, requests, campaigns and statistics.
- **Email notifications:** blood request alerts and campaign digests, sent by a background job queue.
- **Multilingual:** French, English and Arabic (RTL).

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS + shadcn/ui, PostgreSQL with Prisma, Resend / Nodemailer for email, Docker.

## Getting started

Requirements: Node.js 20+, pnpm, a PostgreSQL database.

```bash
pnpm install                  # also runs `prisma generate`
cp .env.example .env          # then fill in the values below
pnpm prisma migrate deploy    # create the tables
pnpm db:seed                  # optional: sample data
pnpm dev                      # http://localhost:3000
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL`, `DIRECT_URL` | PostgreSQL connection strings |
| `AUTH_SECRET` | Signs sessions and hashes rate-limit keys. Use a long random value. |
| `NEXT_PUBLIC_BASE_URL` | Public URL of the site |
| `SMTP_*`, `FROM_EMAIL`, `RESEND_API_KEY` | Email sending |
| `CRON_SECRET` | Protects `/api/jobs/process` |
| `DISCORD_WEBHOOK_URL` | Optional notifications |
| `NEXT_PUBLIC_FIREBASE_*`, `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | Optional client services |

## Scripts

| Command | Action |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` / `pnpm format` | Lint and format |
| `pnpm db:seed` | Seed the database |
| `pnpm db:studio` | Open Prisma Studio |

## Deployment

```bash
docker compose up -d --build
```

`compose.yml` starts the app (standalone Next.js build), PostgreSQL 16, and a cron container that calls `/api/jobs/process` every 2 hours with `CRON_SECRET`. Set `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` in `.env`.

`GET /api/health` reports status, database connectivity and version.

## Project layout

```
actions/   server actions (public endpoints: check access inside each one)
app/       routes and pages
auth/      sessions and action wrappers
jobs/      email job queue and digests
lib/       shared helpers (rate limiting, privacy, utils)
prisma/    schema
```
