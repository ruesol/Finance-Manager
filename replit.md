# Finance Manager

A personal finance tracker: an Expo/React Native mobile app for managing accounts and transactions, backed by an Express API server, with a shared, contract-first API layer generated from an OpenAPI spec.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port from `PORT` env var, proxied under `/api`)
- `pnpm --filter @workspace/finance-mobile run dev` — run the mobile app's Expo dev server (started automatically as a workflow; do not run `pnpm dev` from the shell — see the `pnpm-workspace` skill)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- Mobile: Expo (React Native) + Expo Router
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec) — generates Zod schemas + React Query hooks
- Build: esbuild (API server bundle), Expo static build (mobile production)

## Where things live

| Package | What it is | Docs |
|---|---|---|
| `artifacts/finance-mobile` | The mobile app (Expo Router screens, DDD-lite domain layer, local `AsyncStorage` persistence) | [README](artifacts/finance-mobile/README.md) |
| `artifacts/api-server` | Express API server, mounted at `/api` | [README](artifacts/api-server/README.md) |
| `artifacts/mockup-sandbox` | Internal design/canvas tooling, not part of the shipped product | — |
| `lib/db` | Drizzle ORM schema + Postgres client — source of truth for the DB schema (`lib/db/src/schema`) | [README](lib/db/README.md) |
| `lib/api-spec` | OpenAPI contract (`lib/api-spec/openapi.yaml`) — source of truth for the API surface | [README](lib/api-spec/README.md) |
| `lib/api-zod` | Generated Zod schemas from the OpenAPI spec (server-side validation) | [README](lib/api-zod/README.md) |
| `lib/api-client-react` | Generated React Query hooks from the OpenAPI spec (client-side calls) | [README](lib/api-client-react/README.md) |
| `scripts` | Shared workspace utility scripts (e.g. `post-merge.sh`) | — |

Each package README above covers its internal folder structure ("what's where") in more detail than this file does.

## Architecture decisions

- **Contract-first API**: the OpenAPI spec in `lib/api-spec/openapi.yaml` is the single source of truth for routes/schemas. Both the server's Zod validation (`lib/api-zod`) and the client's React Query hooks (`lib/api-client-react`) are generated from it via Orval — never hand-edit the generated files.
- **Hexagonal/DDD-lite mobile app**: `artifacts/finance-mobile` separates plain domain types (`domain/`) from storage-agnostic repository interfaces (`ports/`) and their concrete implementations (`adapters/`), wired into screens via `context/ServiceContext.tsx`. This lets the storage backend (currently `AsyncStorage`) be swapped for the real API later without touching UI code.
- **Flat file-based routing in Expo Router**: all mobile app routes live as flat files directly under `app/`, including dynamic routes, which use bracket segments in the filename (`edit-account-[id].tsx`) rather than nested folders. Keeps route naming predictable and mirrors the flat static routes.
- **API server rebuilds fully on every `dev` run** (no file-watcher): `pnpm --filter @workspace/api-server run dev` bundles with esbuild, then starts the bundle. This trades hot-reload for simplicity — re-run `dev` after code changes.
- **DB schema is currently empty**: `lib/db/src/schema/index.ts` has no tables yet; the mobile app persists locally via `AsyncStorage`. Add tables here first when API-backed persistence is needed.

## Product

Finance Manager Mobile lets a user:

- Create and manage financial accounts (checking, savings, wallet, investment, credit card), each with a name, type, balance, and currency.
- Record income and expense transactions against an account, with description, date, and category.
- View transaction details and account balances, and see aggregate stats (via the Stats tab).
- All UI copy is in Italian; the app is aimed at Italian-speaking users.

Currently all data is stored locally on-device — there is no cross-device sync or server-side persistence yet.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Exporting a clean history to GitHub

This Repl's Git history and remotes (`main-repl`, `gitsafe-backup`, `subrepl-*`) are wired into Replit's own checkpoint/backup infrastructure. Never rewrite history (`git filter-repo`/`filter-branch`, force-push, remote surgery) directly on this live repo — it can desync Replit's checkpoint system.

To publish a version of this codebase to GitHub without Replit/Agent tooling traces (`.replit`, `.replitignore`, `**/.replit-artifact/`, `.agents/`, `artifacts/mockup-sandbox/`) showing up in the code or commit history, do the rewrite in an isolated copy instead:

```bash
# 1) Isolated copy — the live Repl is never touched by anything below
cd ~ && cp -r workspace workspace-clean-export && cd workspace-clean-export

# 2) Detach the copy from Replit's live git wiring
git remote remove main-repl
git remote remove gitsafe-backup
git remote remove subrepl-z77bqj8f   # name may differ; check `git remote -v`

# 3) Rewrite history in the copy only
pip install --user git-filter-repo
export PATH="$HOME/.local/bin:$PATH"
git filter-repo --force \
  --path .replit --path .replitignore --path .agents \
  --path artifacts/mockup-sandbox --path-glob '**/.replit-artifact' \
  --invert-paths

# 4) Verify, then push the copy (not the live repo) to GitHub
git log --all -p | grep -iE 'replit|mockup-sandbox|agent'
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main --force
```

This produces a fresh, unrelated commit history for GitHub — anyone with an existing clone/fork of the old history will see it diverge, and any already-connected GitHub remote needs a force-push to adopt it. `.gitignore` already excludes these paths going forward so new commits inside the Repl won't reintroduce them into the live history either (though they remain untracked-but-present on disk so Replit's own tooling keeps working).

## Gotchas

- `lib/api-zod` and `lib/api-client-react` `src/generated/` files are overwritten by codegen — never hand-edit them, edit `lib/api-spec/openapi.yaml` and re-run codegen instead.
- Do not change the OpenAPI `info.title` in `lib/api-spec/openapi.yaml` — it controls generated file/import paths.
- `artifacts/finance-mobile/package.json` pins `react`, `react-dom`, `@types/react`, `@types/react-dom` to exact versions instead of the shared `catalog:` entries because Expo requires specific versions — don't "fix" this without confirming Expo SDK compatibility.
- `artifacts/api-server`'s `dev` script does a full rebuild on every run (no watch mode) — re-run it after code changes instead of expecting hot-reload.
- `artifacts/mockup-sandbox` is Replit's internal design tooling, not part of the shipped product — its removal from version control is tracked separately; leave its internal code untouched.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
