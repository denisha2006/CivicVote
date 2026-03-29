# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Anonymous ticket-based voting system (CivicVote).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, TanStack React Query, Wouter routing, Recharts, Tailwind CSS

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── voting-app/         # React + Vite frontend (CivicVote)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Application Features

### CivicVote — Anonymous Ticket-Based Voting System

**Voter flow:**
1. Voter visits `/` and enters their Poll ID + Ticket Code
2. System validates ticket (must exist, belong to poll, be unused)
3. Voter sees poll options and casts ballot
4. Ticket is permanently marked as used → vote recorded anonymously

**Admin flow:**
1. Visit `/admin` to see all polls
2. Create poll at `/admin/polls/new` (title, description, options inline)
3. Manage at `/admin/polls/:pollId` — generate tickets (1–500), view live results chart, see ticket status

### Authentication

Admin portal is protected by session-based authentication (express-session + connect-pg-simple PostgreSQL store):
- Register at `/admin/register` (username + email + password, bcrypt cost 12)
- Login at `/admin/login`
- All `/api/polls*` routes require `requireAuth` middleware; `/api/vote*` and `/api/auth*` are public
- Session cookie: `httpOnly`, 7-day expiry; `SameSite=none; Secure` in production
- Session table: `user_sessions` (manually created, not auto-created due to esbuild bundling)

### Database Schema

- **polls** — id, title, description, created_at
- **options** — id, poll_id (FK), text
- **tickets** — id, poll_id (FK), code (unique), used, created_at
- **votes** — id, option_id (FK), ticket_id (FK), created_at
- **admins** — id, username (unique), email (unique), password_hash, created_at
- **user_sessions** — sid, sess, expire (connect-pg-simple managed)

### API Routes (all under `/api`)

| Method | Path | Description |
|--------|------|-------------|
| GET | /polls | List all polls |
| POST | /polls | Create poll |
| GET | /polls/:pollId | Get poll with options |
| DELETE | /polls/:pollId | Delete poll |
| POST | /polls/:pollId/options | Add option |
| DELETE | /polls/:pollId/options/:optionId | Delete option |
| GET | /polls/:pollId/tickets | List tickets |
| POST | /polls/:pollId/tickets | Generate N tickets |
| GET | /polls/:pollId/results | Get vote counts |
| POST | /vote/validate | Validate ticket + return poll |
| POST | /vote | Cast vote |

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly`

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes: `src/routes/health.ts`, `src/routes/polls.ts`, `src/routes/votes.ts`.

### `artifacts/voting-app` (`@workspace/voting-app`)

React + Vite frontend. Pages: `voter.tsx`, `admin-dashboard.tsx`, `admin-create-poll.tsx`, `admin-poll-detail.tsx`.

### `lib/db` (`@workspace/db`)

Schema: polls, options, tickets, votes tables.

- Dev: `pnpm --filter @workspace/db run push`

### `lib/api-spec` (`@workspace/api-spec`)

Run codegen: `pnpm --filter @workspace/api-spec run codegen`
