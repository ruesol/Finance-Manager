# Finance Manager Mobile

Expo (React Native + Expo Router) mobile app for tracking personal accounts and transactions. UI copy is in Italian (target audience); code, comments, and docs are in English.

## Purpose

User-facing mobile app: manage accounts (checking, savings, wallet, investment, credit card), record income/expense transactions, and view balances/stats. Data is currently persisted locally on-device via `AsyncStorage` (see Architecture below) — there is no server-side persistence yet, though `@workspace/api-client-react` is wired up for future API integration.

## Architecture: hexagonal / DDD-lite

The app separates domain logic from storage and UI so the storage backend can be swapped later (e.g. to the real API) without touching screens:

```
domain/       # Plain domain types & value objects — no framework/storage dependencies
  Account.ts, Transaction.ts, Money.ts

ports/        # Interfaces the domain depends on (repository contracts)
  AccountRepository.ts, TransactionRepository.ts

adapters/     # Concrete implementations of the ports
  AsyncStorageAccountRepository.ts, AsyncStorageTransactionRepository.ts

context/      # Wires adapters into React via context, exposed through useServices()
  ServiceContext.tsx
```

Screens never talk to `AsyncStorage` directly — they call `useServices()` to get a repository (a `ports/*` interface) and depend only on the domain types. To point the app at a real backend later, add a new adapter implementing the same port and swap it in `ServiceContext.tsx`.

## App structure (Expo Router)

```
app/
  _layout.tsx              # Root stack layout — registers all top-level screens
  (tabs)/                  # Tab navigator group: home, accounts, stats, settings
  add-account.tsx          # Static routes: flat files at the app root
  add-transaction.tsx
  edit-account-[id].tsx    # Dynamic routes: flat files using bracket segments in the filename
  transaction-[id].tsx
  +not-found.tsx
```

Routing convention: **all routes are flat files directly under `app/`**, including dynamic ones (`name-[id].tsx` rather than a `name/[id].tsx` subfolder). Follow this pattern for any new screen so route naming stays predictable.

## Other directories

```
components/   # Shared UI components (ErrorBoundary, ErrorFallback, KeyboardAwareScrollViewCompat)
hooks/        # React hooks (useColors — theme-aware color tokens)
constants/    # Static values (colors.ts — light/dark palettes)
server/       # Standalone zero-dependency Node server that serves the production static Expo build
scripts/      # build.js — builds a static Expo Go deployment (bundles + manifests) for `server/` to serve
```

## Scripts

- `pnpm --filter @workspace/finance-mobile run dev` — starts the Expo dev server (Metro) bound to the Replit-assigned `PORT`.
- `pnpm --filter @workspace/finance-mobile run build` — produces a static Expo Go build (`static-build/`) for production serving.
- `pnpm --filter @workspace/finance-mobile run serve` — runs `server/serve.js` against the build output (production).
- `pnpm --filter @workspace/finance-mobile run typecheck` — type-only check, no emit.

## Known dependency-pinning gotcha

A few packages in `package.json` (`react`, `react-dom`, `@types/react`, `@types/react-dom`) are pinned to exact/`~` versions instead of using the shared `catalog:` entries, because Expo requires specific versions to match its SDK. This is intentional — don't "fix" it to use `catalog:` without first confirming compatibility with the installed Expo SDK version.

## Relates to

- `@workspace/api-client-react` — generated React Query hooks, available for future API-backed features.
