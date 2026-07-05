# @workspace/api-spec

The single source of truth for the HTTP API contract, written as an OpenAPI 3.1 document.

## Purpose

- `openapi.yaml` defines every route, request/response shape, and schema the API server exposes.
- Running codegen turns this spec into the generated Zod schemas (`lib/api-zod`) and React Query hooks (`lib/api-client-react`) used by the server and clients respectively.
- This package has no runtime code of its own — it's contract + codegen config only.

## Structure

```
openapi.yaml       # The OpenAPI contract — add/modify paths & schemas here first
orval.config.ts     # Orval codegen configuration (outputs to lib/api-zod and lib/api-client-react)
```

**Do not change `info.title`** in `openapi.yaml` — it controls the generated file/import paths in the downstream packages.

## Scripts

- `pnpm --filter @workspace/api-spec run codegen` — regenerates `lib/api-zod` and `lib/api-client-react` from `openapi.yaml`, then typechecks the affected libs.

## Workflow

1. Add or edit a path/schema in `openapi.yaml`.
2. Run codegen.
3. Use the newly generated Zod schema in `artifacts/api-server` route handlers and the generated React Query hook in client code.

## Relates to

- `lib/api-zod` — generated Zod validation/types (server-side consumer).
- `lib/api-client-react` — generated React Query hooks (client-side consumer, e.g. `artifacts/finance-mobile`).
