# RIVV Infrastructure Checklist

This is the recommended setup order after Sprint 2.

## Create First

1. `GitHub organization`
   Use an org account, not a personal repo namespace, so Apple, Google, Expo, hosting, and contractors can be managed cleanly.
2. `Expo account`
   Needed for EAS builds, updates, and device/testing workflows.
3. `Apple Developer Program`
   Needed for iOS distribution, TestFlight, and App Store release.
4. `Google Play Console`
   Needed for Android distribution and closed/open testing tracks.
5. `Domain + transactional email`
   Buy the brand domain and set up support addresses like `support@`, `legal@`, and `security@`.

## Recommended Product Stack

1. `Primary database: Supabase Postgres`
   Best single starting point if you want one place for Postgres, auth-adjacent tooling, storage, and realtime options.
2. `Alternative database: Neon Postgres`
   Good if you want cleaner separation between your app backend and the database layer, and you plan to own auth fully in the API.
3. `Identity verification: Persona`
   Best fit for hosted/mobile-friendly identity and age verification flows.
4. `Realtime video: LiveKit Cloud`
   Best fit for 1:1 video, server-controlled token issuance, and later room webhooks.
5. `Web hosting: Vercel`
   Best fit for the current Next.js companion website.
6. `Analytics: PostHog`
   Good first analytics layer for activation, retention, and funnel tracking.
7. `Error monitoring: Sentry`
   Add once real API/mobile traffic starts.

## Databases To Actually Create

1. `Development Postgres`
   One database for local/dev integration and schema iteration.
2. `Staging Postgres`
   Mirrors production shape and is used for QA, closed alpha, and test provider keys.
3. `Production Postgres`
   Locked down, separate credentials, backups enabled, least-privilege access only.
4. `Redis or equivalent`
   Add this before QuickMatch. It will be needed for queueing, presence, rate limits, and short-lived room/session state.

Do not manually create the `users` table for the current API. The server now bootstraps its own base schema on startup when `DATABASE_URL` is configured.

## Suggested Ownership Boundaries

1. `API owns auth/session logic`
   Keep the current JWT/session model in the API.
2. `Postgres stores users, profiles, tournaments, threads, reports, sponsors`
   Move off the JSON file store before QuickMatch work begins.
3. `Verification vendor stays external`
   Store status, provider id, and timestamps in Postgres; do not store raw ID documents in your app database.
4. `LiveKit stays external`
   Your API should mint room tokens and receive room webhooks.

## Environment Variables You Will Need Soon

### API

```bash
PORT=
HOST=
RIVV_JWT_SECRET=
RIVV_STORE_DRIVER=
RIVV_DATA_FILE=
RIVV_VERIFICATION_PROVIDER=
DATABASE_URL=
REDIS_URL=
LIVEKIT_URL=
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=
PERSONA_API_KEY=
PERSONA_TEMPLATE_ID=
```

### Mobile

```bash
EXPO_PUBLIC_API_BASE_URL=
```

### Web

```bash
NEXT_PUBLIC_API_BASE_URL=
```

## Migration Priority

1. Replace JSON storage with Postgres.
2. Add real verification provider credentials and hosted flow.
3. Add LiveKit token issuance endpoints.
4. Add Redis for QuickMatch and tournament session coordination.
5. Add analytics and error monitoring before external beta traffic.
