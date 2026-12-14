# Implementation Plan: UI fidelity (addendum)

**Branch**: `{YYYYMMDD}/{name}/008-ui-fidelity` · **Spec**: [spec.md](spec.md)

## Summary
Bring the rebuild in line with the built app using docs 09, 10, 11 and the corrections in 12. Mostly changes to what
001–006 already build: theme values, the Executive section frame, chart blocks, labels, messages and explorer state.

## Technical context
Builds on 001 (theme, components, chart blocks), 002 (filters, `resolveWindow`), 003 (services), 004–006 (pages).
No new endpoints; one endpoint name corrected (`/operations/issues`).

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| II One source of truth | ✅ | Labels and definitions stay in `metricCatalog.ts`; colours stay in `src/theme` |
| III Contract first | ✅ | Only the Issues counts path changes, to match the backend |
| IV MVVM | ✅ | View choice in a store, picked in the view-models; views only render |
| V Test first | ✅ | Catalog-vs-inventory test, `pickKpis`, format and comparison tests before views |
| VI Honest UI | ✅ | Empty buckets explain themselves; hidden sections stay hidden |
| VIII Accessible | ✅ | Real buttons, focus ring, contrast check |

## Where each change goes

| Area | Files | Source |
| --- | --- | --- |
| Theme values | `src/theme/tokens.css`, `src/theme/chartColors.ts`, `src/theme/index.css` | 09 § 1, 11 § 1 |
| Summary / Full detail | `src/stores/executiveStore.ts` (`fullDetail`), `src/viewmodels/executive/shared.ts` (`useSectionMode`, `pickKpis`, per-section `PRIMARY` lists), `src/views/executive/ExecSectionFrame.tsx` (`SegmentedControl`), each `*Section.tsx` | 09 § 2, 10 |
| Operations links | `opsLink` in the Experience, Reliability, Quality, Cost view-models; `useDrill().toIssues` | 12 C6 |
| Chart blocks | `ChartCard`, `TimeChart`, `BarList` (link rows), `ChartTooltip`, `Heatmap` in `src/components/charts/` | 09 § 3–4 |
| Tooltip text | `*Tooltip` functions in the executive and operations view-models | 09 § 3 |
| Drill banners | `src/viewmodels/useDrillBannerVM.ts`, `IssuesSection` focus note, `useIssuesVM.open` | 09 § 4 |
| Labels and definitions | `src/models/metricCatalog.ts`, `BOX_TEXT` in `useIssuesVM.ts`, `issueColumns.tsx` | 10 |
| Hidden parts | `OperationsPage` (no Early warnings), `ISSUE_BOXES` (no disruptions), Performance and Consumption metric lists | 12 C4–C5 |
| Header, tabs, error screen | `AppShell.tsx`, `useAppShellVM.ts`, `ErrorScreen.tsx` | 11 § 2 |
| Filter bar | `GlobalFilterBar.tsx`, `useFilterBarVM.ts`, `models/filters.ts` (`FILTER_LABELS`, `resolveWindow`) | 11 § 3 |
| Formats and comparison | `src/lib/format.ts`, `src/lib/metricFormat.ts`, `src/lib/dates.ts`, `src/lib/chartData.ts` | 11 § 4–5 |
| Summary lists | `useExecSummaryVM.ts` (`problemLines`, 4 / 2 limits, empty text) | 11 § 6 |
| States and tables | `KpiGrid`, `DataTable`, section frames, explorer `Loading` | 11 § 7–8 |
| Explorer | `src/stores/explorerStore.ts`, `useExplorerVM.ts`, `ExplorerPage.tsx`, `CollapsiblePanel.tsx` | 10, 11 § 9 |
| Moving between pages | `useDrill` in `viewmodels/executive/shared.ts`, `focusToList` and `open` in `useIssuesVM.ts`, `useDrillBannerVM.ts`, `resetForDrill` in `explorerStore.ts`, `useExplorerVM.ts` | 13 |
| Endpoint name | `src/services/dashboardService.ts` | 12 C3 |

## Decisions
| Decision | Why |
| --- | --- |
| Corrections in a new file, earlier files untouched | Earlier files are already with the client team |
| Built app is the reference where docs and HTML wireframes differ | The v2 HTML is a later, different design |
| View choice in memory, not the URL | Matches the built app; the URL holds only the global filters |
