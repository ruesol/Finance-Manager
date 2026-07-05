# API Server

Express 5 backend for Finance Manager. Serves all HTTP endpoints under the `/api` base path (see `pnpm-workspace` skill for how the shared reverse proxy routes requests to this service).

## Purpose

- Hosts the REST API described by the OpenAPI contract in `lib/api-spec`.
- Validates requests/responses with the generated Zod schemas from `@workspace/api-zod`.
- Talks to Postgres via `@workspace/db` (Drizzle ORM) when routes need persistence.

## Structure

```
src/
  index.ts       # Entry point — reads PORT, starts the HTTP server
  app.ts         # Express app wiring: pino-http logging, CORS, JSON body parsing, mounts routes
  lib/
    logger.ts    # Singleton pino logger — use this (or req.log in handlers) instead of console.log
  routes/
    index.ts     # Root router, combines all sub-routers
    health.ts    # GET /healthz
```

Add new endpoints by creating a router module under `src/routes/` and mounting it in `src/routes/index.ts`. Define the corresponding path/schema in `lib/api-spec/openapi.yaml` first and run codegen (see below) so the Zod types stay in sync.

## Scripts

- `pnpm --filter @workspace/api-server run dev` — full esbuild bundle, then runs the bundled server. There is no file-watcher/hot-reload: every `dev` invocation performs a complete rebuild before starting. This is intentional for simplicity but means you must re-run `dev` after every code change instead of relying on live-reload.
- `pnpm --filter @workspace/api-server run build` — bundles `src/index.ts` into `dist/index.mjs` via esbuild (see `build.mjs`).
- `pnpm --filter @workspace/api-server run start` — runs the already-built `dist/index.mjs` (used in production).
- `pnpm --filter @workspace/api-server run typecheck` — type-only check, no emit.

## Relates to

- `lib/api-spec` — source-of-truth OpenAPI contract for this server's routes.
- `lib/api-zod` — generated Zod schemas/types used to validate requests and responses here.
- `lib/db` — Drizzle ORM client and schema for Postgres access.
