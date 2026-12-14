# Implementation Plan: Global filters and comparison

**Branch**: `{YYYYMMDD}/{name}/002-global-filters` · **Spec**: [spec.md](spec.md)

## Summary
URL-backed filters, a pure window resolver for current and previous periods (including this month vs. all of last
month), and the filter bar with chips, Reset, comparison note and counts.

## Technical context
TanStack Router typed search params; pure TypeScript models; Vitest for logic; Playwright for the bar.
Filter options (`firstDate`, `lastDate`, channels, people) come from `/api/v1/meta` (feature 003); until then a
stub in `src/services/mock/` supplies them.

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| II One source of truth | ✅ | Filter labels in `FILTER_LABELS` in `models/filters.ts` |
| III Contract first | ✅ | Query params named as in `05-api-contract.md` |
| IV MVVM | ✅ | Logic in `models/filters.ts`; `useGlobalFilters`, `useFilterBarVM`; `GlobalFilterBar` renders |
| V Test first | ✅ | Resolver and parser tests before code |
| VI Honest UI | ✅ | Comparison note when lengths differ |
| VII Privacy | ✅ | Filters in URL only; person names are already visible to the reader |

## Project structure
```
src/lib/dates.ts                 day numbers, labels, firstOfMonth, lastOfMonth, monthName, isoOf
src/models/filters.ts            Filters, DEFAULT_FILTERS, FILTER_LABELS, parseFilters, resolveWindow, VERSION_VIEW_ENABLED
src/app/router.tsx               validateSearch → parseFilters
src/viewmodels/useGlobalFilters.ts   filters + options + window + query params (from, to, prevFrom, prevTo…)
src/viewmodels/useFilterBarVM.ts     options, chips, reset, custom range, count line
src/views/layout/GlobalFilterBar.tsx
tests/unit/models/filters.test.ts, tests/unit/lib/dates.test.ts, tests/e2e/filters.spec.ts
```

## Data model
```ts
type Period = 'today' | '7' | '14' | '30' | 'month' | 'custom';
interface DayRange { from: number; to: number }          // day numbers, UTC
interface ResolvedWindow {
  cur: DayRange; days: number; prev: DayRange | null; prevDays: number;
  scale: number;            // days / prevDays; multiplies previous totals marked scalable
  cmpLabel: string;         // "previous 30 days" | "previous day" | "all of November"
  periodText: string;       // "last 30 days" | "this month" | "10 Nov – 19 Nov"
  rangeText: string;        // "1 Nov – 30 Nov"
  cmpNote: string;          // shown when lengths differ, else ''
}
```

## Contracts used
Every data request adds `assistant, from, to, prevFrom, prevTo, channel, person, type, result`
(`05-api-contract.md` § Query parameters). `/api/v1/overview` gives the count line.

## Design decisions
| Decision | Why |
| --- | --- |
| Day numbers (days since epoch, UTC) internally | Easy arithmetic and comparison; ISO only at the edges |
| Scale factor on the window, applied in `comparisonLine` | Backend stays simple; one place adjusts all totals |
| Filters validated in the router | Invalid URLs never reach view-models |

## Complexity tracking
None.
