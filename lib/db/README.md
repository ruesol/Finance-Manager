# @workspace/db

Postgres access layer built on Drizzle ORM. This is the source of truth for the database schema.

## Purpose

- Defines the Drizzle table schemas for the whole project.
- Exports a ready-to-use `db` client (and the underlying `pg` `pool`) for server code to query with.
- Provides the `push` / `push-force` scripts used to sync the schema to the database during development.

## Structure

```
src/
  index.ts         # Creates the pg Pool + Drizzle client (db), re-exports the schema
  schema/
    index.ts       # Add one export per table/model here (currently empty — no tables defined yet)
drizzle.config.ts   # drizzle-kit config used by the push scripts
```

Each table should define a Drizzle table, an insert schema (via `drizzle-zod`), and inferred types, then be re-exported from `schema/index.ts`. See the comment block in `schema/index.ts` for the expected shape.

## Scripts

- `pnpm --filter @workspace/db run push` — pushes local schema changes to the database (dev only).
- `pnpm --filter @workspace/db run push-force` — same, but skips confirmation prompts (destructive — use with care).

## Relates to

- `artifacts/api-server` — the only current consumer of this package; imports `db` and schema types for its routes.
- Requires `DATABASE_URL` to be set (see root `replit.md`).
