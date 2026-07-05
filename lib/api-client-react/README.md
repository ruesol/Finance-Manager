# @workspace/api-client-react

Generated React Query (`@tanstack/react-query`) hooks for calling the API from React/React Native clients. **Do not hand-edit files under `src/generated/`** — they are produced by Orval from `lib/api-spec/openapi.yaml`.

## Purpose

- Provides typed hooks (e.g. `useHealthCheck()`) so client code never hand-writes `fetch` calls or duplicates response types.
- Wraps a shared `custom-fetch` so all requests go through one place (base URL, headers, error handling).

## Structure

```
src/
  index.ts             # Barrel export — import from here, not from src/generated directly
  custom-fetch.ts       # Shared fetch wrapper used by every generated hook
  generated/
    api.ts               # Generated React Query hooks per operation
    api.schemas.ts        # Generated request/response TypeScript types
```

## Regenerating

Run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`. Never edit files in `src/generated/` by hand — they will be overwritten on the next codegen run.

## Relates to

- `lib/api-spec` — the OpenAPI source these hooks are generated from.
- `artifacts/finance-mobile` — the current consumer of these hooks.
