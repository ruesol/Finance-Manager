# @workspace/api-zod

Generated Zod schemas and TypeScript types for the API contract. **Do not hand-edit files under `src/generated/`** — they are produced by Orval from `lib/api-spec/openapi.yaml`.

## Purpose

- Gives the API server runtime-validated types matching the OpenAPI contract (e.g. `HealthCheckResponse.parse(...)`).
- Keeps request/response validation and TypeScript types in lockstep with the spec — no manual duplication.

## Structure

```
src/
  index.ts              # Barrel export — import from here, not from src/generated directly
  generated/
    api.ts               # Generated Zod schemas per operation
    types/                # Generated supporting types (e.g. healthStatus.ts)
```

## Regenerating

Run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`. Never edit files in `src/generated/` by hand — they will be overwritten on the next codegen run.

## Relates to

- `lib/api-spec` — the OpenAPI source these schemas are generated from.
- `artifacts/api-server` — imports these schemas to validate requests/responses.
