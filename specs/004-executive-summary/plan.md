# Implementation Plan: Executive summary

**Branch**: `{YYYYMMDD}/{name}/004-executive-summary` · **Spec**: [spec.md](spec.md)

## Summary
Summary card plus five sections, each a view-model and a view over one endpoint, with comparison lines, targets,
status tags, drill-downs and honest "not available" states.

## Technical context
Uses 002 (`resolveWindow`, `comparisonLine` inputs) and 003 (`dashboardService`, sample data). Charts from 001.
Drill-down focus passed through `drillStore` and Operations' issue box.

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| II One source of truth | ✅ | Labels from `metricCatalog.ts`; a test compares them with the dictionary |
| III Contract first | ✅ | `/executive/*` shapes from the contract |
| IV MVVM | ✅ | One VM hook per section; views only render |
| V Test first | ✅ | `comparisonLine`, `toKpi`, summary list logic tested before views |
| VI Honest UI | ✅ | Unavailable reasons, not-connected notice, no forecasts |
| IX Design with code | ⚠ | FR-008 (Operations links) differs from the wireframe until clarified |

## Project structure
```
src/lib/metricFormat.ts                 formatValue, comparisonLine (scale + label)
src/models/metricCatalog.ts             labels and definitions (Executive keys)
src/viewmodels/executive/shared.ts      useExecContext, useExecQuery, toKpi, useDrill
src/viewmodels/executive/useExecSummaryVM.ts, useAdoptionVM.ts, useQualityVM.ts, useExperienceVM.ts,
                         useReliabilityVM.ts, useCostVM.ts
src/views/executive/ExecutivePage.tsx, ExecSectionFrame.tsx, SummaryCard.tsx, AdoptionSection.tsx,
                    QualitySection.tsx, ExperienceSection.tsx, ReliabilitySection.tsx, CostSection.tsx
src/stores/drillStore.ts, executiveStore.ts
tests/unit/lib/metricFormat.test.ts, tests/unit/viewmodels/executive/*.test.ts, tests/e2e/executive.spec.ts
```

## Data model
`GlanceTile { section, value, previous, unit, status, target }`; `SummaryProblems { failed, counted, topCause, slow,
slowSeconds, denied, flagged }`; `Metric` with `text`, `note`, `unavailableReason`, `scalable`
(contract § Shared shapes).

## Contracts used
`GET /api/v1/executive/{summary, adoption, quality, experience, reliability, cost}` with the global query params.

## Design decisions
| Decision | Why |
| --- | --- |
| Status computed by backend, wording by frontend | One rule for thresholds; wording can change without backend |
| Cost tile treated as scalable in the Summary | Cost is a total; fair comparison against a whole month |
| Drill-down via a store, not URL | Focus is transient; filters stay the shareable state |

## Complexity tracking
| Violation | Why needed | Simpler alternative rejected because |
| --- | --- | --- |
| IX: Operations links in code only | Useful navigation | Pending product owner decision (FR-008) |
