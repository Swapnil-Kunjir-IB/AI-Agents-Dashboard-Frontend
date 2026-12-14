# Implementation Plan: Operations

**Branch**: `{YYYYMMDD}/{name}/005-operations` · **Spec**: [spec.md](spec.md)

## Summary
Operations page with a section index, Issues (tiles + server-paged tables + drill-down banner) and nine data sections.

## Technical context
Uses 003 services and `useSectionQuery`; DataTable and charts from 001; drill focus from 004 via `drillStore`.
Lists use cursor paging from `/operations/issues/{box}`.

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| II One source of truth | ✅ | Box labels in `BOX_TEXT`, figure labels in `metricCatalog.ts` |
| III Contract first | ✅ | `/operations/*` shapes from the contract |
| IV MVVM | ✅ | `useIssuesVM`, `useOpsSectionsVM` hooks; sections render only |
| V Test first | ✅ | Time split, list params and banner logic tested first |
| VI Honest UI | ✅ | Not-available reasons, not-connected and not-configured notices |
| IX Design with code | ✅ | Same section list and labels as the wireframe |

## Project structure
```
src/models/operations.ts (ISSUE_BOXES, IssueCounts, IssueListParams), operationsSections.ts (OpsSections)
src/stores/operationsStore.ts      open box, search per list, freshness search
src/viewmodels/operations/useIssuesVM.ts (BOX_TEXT, columns data, drill banner), useOpsSectionsVM.ts (one hook per section)
src/views/operations/OperationsPage.tsx (SECTIONS index), OpsSectionFrame.tsx, IssuesSection.tsx, issueColumns.tsx,
                     sections/WarningsPerformanceFailures.tsx, SqlQualityConsumption.tsx, UsageFreshnessTelemetryReleases.tsx
src/views/layout/DrillBanner.tsx, src/viewmodels/useDrillBannerVM.ts
tests/unit/viewmodels/operations/*.test.ts, tests/e2e/operations-*.spec.ts
```

## Data model
`IssueBox = 'recurringErrors' | 'failed' | 'slow' | 'lowScore' | 'thumbsDown' | 'expensive' | 'accessDenied' | 'missingTrace'`;
`IssueFocusKind = 'failureCause' | 'qualityIssue' | 'waitBand'`; `FreshnessTable { name, fullName, hoursSinceRefresh, stale, questions }`.

## Contracts used
`GET /api/v1/operations/summary`, `/operations/issues/{box}?search&cursor&limit&focus…`, `/operations/{section}?granularity|rows`.

## Design decisions
| Decision | Why |
| --- | --- |
| Server-side paging for lists | Lists grow with use; the browser holds one page |
| One frame component for all sections | Same title, notice and loading behaviour everywhere |
| Drill focus cleared on leaving Operations | Avoids a hidden filter on the next visit |

## Complexity tracking
None.
