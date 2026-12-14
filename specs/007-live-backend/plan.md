# Implementation Plan: Live backend connection

**Branch**: `{YYYYMMDD}/{name}/007-live-backend` · **Spec**: [spec.md](spec.md)

## Summary
Generate frontend types from the backend's OpenAPI contract, build the models on them, switch to live data, and
confirm caching and error behaviour.

## Technical context
`openapi-typescript` (dev dependency) for generation; backend serves `/openapi.json` and keeps
`contract/openapi.json` in its repo; FastAPI with weak ETags and `Cache-Control: private, no-cache`.

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| III Contract first | ✅ | This feature enforces it in CI |
| IV MVVM | ✅ | Only `services/` changes between modes |
| V Test first | ✅ | Contract drift test before switching pages |
| VII Privacy | ✅ | No bodies in error messages |

## Project structure
```
scripts/gen-api.mjs                 reads contract path (env CONTRACT_PATH or ../AI-Agents-Dashboard-Backend/contract/openapi.json)
src/models/generated/api.ts         generated, committed
src/models/*.ts                     types defined from generated components
src/services/apiClient.ts           dev-only error detail
tests/unit/contract/drift.test.ts   regenerate in memory and compare
tests/e2e/live-smoke.spec.ts        runs against a local backend (optional in CI)
```

## Contracts used
All; source of truth is the backend contract file.

## Design decisions
| Decision | Why |
| --- | --- |
| Generate types, keep hand-written models as thin aliases | Readable names in the UI, compile-time link to the backend |
| Commit generated files | Reviewable diffs; builds don't need the backend |

## Complexity tracking
None.
