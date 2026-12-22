# User Management System

User CRUD app built on the [2026 Boilerplate](https://github.com/bishopZ/2026-Boilerplate), using Next.js, TypeScript and PostgreSQL.

## Setup

Requires Node.js 24+, npm and PostgreSQL 14+.

```bash
npm install
cp .env.example .env
```

## Environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Secret used to sign login tokens |
| `LOCAL_STORAGE_KEY` | Key used to encrypt browser storage |
| `NEXT_PUBLIC_SITE_URL` | Optional. Public site URL, defaults to `http://localhost:3000` |
| `NEXT_PUBLIC_FEATURE_FLAGS` | Optional. Comma-separated `name=true` list |
| `LOGIN_RATE_LIMIT_MAX_ATTEMPTS` | Optional. Failed logins allowed per window, defaults to `5` |
| `LOGIN_RATE_LIMIT_WINDOW_MS` | Optional. Rate limit window, defaults to `900000` |

## Database migration

```bash
createdb user_management
psql -d user_management -f database/schema.sql
```

## Run

```bash
npm run dev
```

Open http://localhost:3000/users. The REST API is at `/api/users` and `/api/users/:id`. POST, PUT, PATCH and DELETE requests need an `x-csrf-token` header matching the `csrf-token` cookie set on any GET request.

Production build:

```bash
npm run build
npm start
```

Tests and checks:

```bash
npm run test:unit
npm run lint
npm run type-check
npm run test:e2e
```
