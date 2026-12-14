# Implementation Plan: Data layer and sample mode

**Branch**: `{YYYYMMDD}/{name}/003-data-layer` · **Spec**: [spec.md](spec.md)

## Summary
HTTP client and service layer, data-version-keyed queries, the freshness check with the refresh switch, and an
in-browser sample backend that follows the contract and the metric dictionary.

## Technical context
TanStack Query (in-memory), fetch-based client, TypeScript models from the contract. Sample data in
`src/services/mock/` with a seeded generator. Vitest for rules; Playwright for header states.

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| II One source of truth | ✅ | Sample rules follow the dictionary; thresholds from `models/domain.ts` |
| III Contract first | ✅ | Types in `src/models/` mirror `05-api-contract.md`; sample returns the same shapes |
| IV MVVM | ✅ | Only `services/` fetches; hooks in `viewmodels/` |
| V Test first | ✅ | Rule tests before mock implementation |
| VI Honest UI | ✅ | "Sample data" badge; Refresh TBD while switched off |
| VII Privacy | ✅ | No storage; generic names only; no bodies in logs |

## Project structure
```
src/models/api.ts, reference.ts, domain.ts (THRESHOLDS), executive.ts, operations.ts, operationsSections.ts, explorer.ts
src/services/apiClient.ts        fetch, unwrap, ApiError
src/services/dashboardService.ts one function per endpoint; usingSampleData
src/services/queryKeys.ts        keys with dataVersion
src/services/mock/               generator.ts (seeded turns), rules.ts, executiveMock.ts, operationsMock.ts,
                                 opsSectionsMock.ts, explorerMock.ts, reference.ts, mockDashboardService.ts
src/viewmodels/useFreshness.ts   REFRESH_ENABLED, FRESHNESS_POLL_MS
src/viewmodels/useSectionQuery.ts  shared loading / error / retry
src/viewmodels/useAppShellVM.ts  dataLabel, delayed, refresh
tests/unit/services/, tests/unit/mock/rules.test.ts, tests/e2e/header-freshness.spec.ts
```

## Data model
See `05-api-contract.md` § Shared shapes (`Metric`, `TimeSeries`, `BreakdownItem`) and § Endpoints.

## Contracts used
All endpoints in `05-api-contract.md`; this feature implements them in sample form.

## Design decisions
| Decision | Why |
| --- | --- |
| Sample backend in the browser, not a mock server process | Zero setup for demos; same code path via `dashboardService` |
| Seeded generator | Same numbers every run, so tests and screenshots are stable |
| Data version in query keys | New data refetches every visible section together; no mixed versions |
| Refresh behind `REFRESH_ENABLED` | Requested off; one line to turn back on |

## Complexity tracking
None.
