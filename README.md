# RIVV

RIVV is a greenfield implementation of the v1 product plan:

- `apps/api`: Fastify API for auth, profile management, verification state, and bootstrap metadata
- `apps/mobile`: Expo-based mobile app shell for `Match`, `Tournaments`, `Inbox`, and `Profile`
- `apps/web`: Next.js companion website for marketing, schedules, watch mode, leaderboard, sponsors, support, and profile surfaces
- `packages/rivv-core`: shared brand tokens, channel definitions, tournament data, and launch content

## Toolchain

This repo uses a local Node install under `.tools/node22` because the base environment did not ship with Node.

Use this PATH before running commands manually:

```bash
export PATH="/home/bethanybeck/apexsocialproject/.tools/node22/bin:$PATH"
```

## Run

Web:

```bash
export PATH="/home/bethanybeck/apexsocialproject/.tools/node22/bin:$PATH"
npm run dev:web
```

API:

```bash
export PATH="/home/bethanybeck/apexsocialproject/.tools/node22/bin:$PATH"
npm run dev:api
```

Copy the API env template first:

```bash
cp apps/api/.env.example apps/api/.env
```

If you have a Postgres database ready, set `DATABASE_URL` in `apps/api/.env`. The API will automatically use Postgres when `DATABASE_URL` is present, otherwise it falls back to the local JSON store.

If you want to force the driver explicitly, set:

```bash
RIVV_STORE_DRIVER=postgres
```

If you want auto-selection, leave `RIVV_STORE_DRIVER` blank (or remove it). With a non-empty `DATABASE_URL`, the API will select Postgres automatically.

The API bootstraps its `users` table automatically on startup, so you do not need to hand-create that table in Supabase first.

Mobile:

```bash
export PATH="/home/bethanybeck/apexsocialproject/.tools/node22/bin:$PATH"
npm run dev:mobile
```

If you are using a physical device or non-default simulator setup, copy the mobile env template and point it at your reachable API host:

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

## Checks

Web build:

```bash
export PATH="/home/bethanybeck/apexsocialproject/.tools/node22/bin:$PATH"
npm run build:web
```

Mobile typecheck:

```bash
export PATH="/home/bethanybeck/apexsocialproject/.tools/node22/bin:$PATH"
npm run typecheck:mobile
```

API test + typecheck:

```bash
export PATH="/home/bethanybeck/apexsocialproject/.tools/node22/bin:$PATH"
npm run typecheck:api
npm run test:api
```

## Supabase + GitHub quick connect

1. Create `apps/api/.env` from `apps/api/.env.example` if you have not already.
2. Paste your Supabase Postgres connection string into `DATABASE_URL`.
3. Keep `RIVV_STORE_DRIVER` empty for auto mode, or set `postgres` explicitly.
4. Start the API and call `GET /api/health`; confirm `storeDriver` is `postgres`.
5. GitHub remote is already linked in this repo as:
   `origin = https://github.com/apexnexus-Richard/apexsocialproject.git`

## Current implementation scope

- Loud electric-arcade branding aligned to the RIVV brief
- Fastify backend scaffold with JWT auth, profile persistence, verification state transitions, and bootstrap metadata
- Config-driven persistence with a JSON dev store and a Postgres store suitable for Supabase or another managed Postgres host
- Mobile onboarding, verification gate, QuickMatch shell, tournaments shell, inbox, and profile
- Companion web surfaces for home, schedule, leaderboard, sponsors, support, watch, and profile
- Shared prize-event rule: at most one sponsor-backed prize tournament per day, only on funded days

## API endpoints

- `GET /api/health`
- `GET /api/meta/bootstrap`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/session`
- `GET /api/profile/me`
- `PATCH /api/profile/me`
- `GET /api/verification/status`
- `POST /api/verification/start`
- `POST /api/verification/complete`

`GET /api/health` now also reports the active `storeDriver`, which is useful when you are switching between the JSON fallback and Postgres.

## Not yet implemented

- Real ID verification vendor integration, WebRTC, push notifications, or fully provisioned production infrastructure
- Real tournament engine, audience vote integrity, sponsor CMS, inbox persistence, or admin tooling
- Native icon/splash design replacement for the Expo defaults
