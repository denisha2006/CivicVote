# CivicVote

An anonymous ticket-based voting system. Admins create polls and issue single-use ticket codes. Voters use those codes to cast a ballot — no accounts, no tracking.

---

## How it works

- **Admin portal** (`/admin`) — protected by email/password login. Create polls, generate ticket codes, view live results.
- **Voter portal** (`/`) — completely public. Enter a Poll ID and ticket code to vote once.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 24+ | https://nodejs.org |
| pnpm | 9+ | `npm install -g pnpm` |
| PostgreSQL | 15+ | https://www.postgresql.org/download |

---

## Export from Replit

1. Open the Replit project.
2. Click the three-dot menu (⋯) in the top toolbar → **Download as zip**.
3. Unzip the archive and open the folder in your terminal.

---

## Local setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Create a `.env` file

Create a `.env` file in the **project root** with the following variables:

```env
# PostgreSQL connection string
DATABASE_URL=postgresql://user:password@localhost:5432/civicvote

# A long random string used to sign session cookies
SESSION_SECRET=replace-this-with-a-long-random-secret
```

> Generate a strong secret with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 3. Create the database

```bash
createdb civicvote
```

### 4. Push the schema

This creates all application tables (polls, options, tickets, votes, admins):

```bash
pnpm --filter @workspace/db run push
```

### 5. Create the session table

`connect-pg-simple` needs a dedicated table to store login sessions:

```bash
psql $DATABASE_URL -c "
CREATE TABLE IF NOT EXISTS user_sessions (
  sid VARCHAR NOT NULL COLLATE \"default\",
  sess JSON NOT NULL,
  expire TIMESTAMP(6) NOT NULL,
  CONSTRAINT user_sessions_pkey PRIMARY KEY (sid) NOT DEFERRABLE INITIALLY IMMEDIATE
) WITH (OIDS=FALSE);
CREATE INDEX IF NOT EXISTS IDX_session_expire ON user_sessions (expire);
"
```

---

## Running the project

The app has two servers. Open **two terminal tabs** and run each command:

**Terminal 1 — API server** (runs on port 8080 by default):

```bash
pnpm --filter @workspace/api-server run dev
```

**Terminal 2 — Frontend** (runs on port 21200 by default):

```bash
pnpm --filter @workspace/voting-app run dev
```

Then open **http://localhost:21200** in your browser.

> The frontend proxies API calls to `localhost:8080`. If you change the API port, update `artifacts/voting-app/vite.config.ts` accordingly.

---

## First-time use

1. Go to **http://localhost:21200/admin/register** to create your admin account.
2. Log in at **/admin/login**.
3. Create a poll, generate ticket codes, and share them with your voters.
4. Voters visit **http://localhost:21200**, enter their Poll ID and ticket code, and vote.

---

## Project structure

```
├── artifacts/
│   ├── api-server/       # Express 5 API (auth, polls, votes)
│   └── voting-app/       # React + Vite frontend
├── lib/
│   ├── api-spec/         # OpenAPI spec + Orval codegen config
│   ├── api-client-react/ # Generated React Query hooks
│   ├── api-zod/          # Generated Zod schemas
│   └── db/               # Drizzle ORM schema + connection
├── pnpm-workspace.yaml
└── tsconfig.json
```

---

## Environment variables reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Secret for signing session cookies (min 32 chars) |
| `PORT` | No | API server port (default: `8080`) |
| `NODE_ENV` | No | Set to `production` for secure cookies |

---

## Building for production

```bash
# Build everything
pnpm run build

# Start the API server
pnpm --filter @workspace/api-server run start

# Serve the frontend build
pnpm --filter @workspace/voting-app run serve
```

In production, set `NODE_ENV=production` so session cookies are sent with `Secure` and `SameSite=none` flags.
