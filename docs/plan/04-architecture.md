# 4. Architecture

## Stack

| Concern | Choice | Why |
| --- | --- | --- |
| Build | Vite + React 19 + TypeScript (strict) | Fast dev server, typed code |
| Routing and filters | TanStack Router, typed search params | Filters in the URL: shareable, back/forward works |
| Server data | TanStack Query, in-memory cache | Caching, retries, refetch when the data version changes |
| Tables | TanStack Table | Sorting, paging, columns for Issues, freshness and explorer |
| UI-only state | Zustand, no persistence | Open panels, selections; lost on reload by design |
| Components | shadcn/ui (Radix + Tailwind CSS v4) | Accessible primitives we own and can restyle |
| Charts | Recharts | Composable, themeable |

## Layers (MVVM)

```
views/        V   React components. Call one view-model hook and render. No fetching, URL reading or maths.
viewmodels/   VM  Hooks that join URL filters + TanStack Query + Zustand into display values and handlers.
models/       M   Types and pure logic: filters, comparison windows, metric labels, API shapes. No React.
services/         The only code that talks to the backend: dashboardService, apiClient, queryKeys.
  mock/           Sample data that follows the contract and the metric dictionary.
stores/           Zustand stores for UI-only state.
components/       ui/ (shadcn primitives), common/ (app building blocks), charts/ (chart building blocks).
theme/            tokens.css (palette, semantic and chart colours), index.css (type scale).
lib/              dates, number formatting, metric comparison text.
```

Dependency direction: views → viewmodels → services/models/stores. Never the other way.

## Folder layout

```
src/
  app/          App.tsx, router.tsx (routes + filter search params), queryClient.ts
  models/       filters.ts, metricCatalog.ts, executive.ts, operations.ts, operationsSections.ts, explorer.ts, api.ts
  services/     dashboardService.ts, apiClient.ts, queryKeys.ts, mock/
  viewmodels/   useGlobalFilters.ts, useFreshness.ts, useAppShellVM.ts, executive/, operations/, explorer/
  stores/       uiStore, drillStore, executiveStore, operationsStore, explorerStore
  views/        layout/ (AppShell, GlobalFilterBar, DrillBanner), executive/, operations/, explorer/
  components/   ui/, common/ (SectionCard, KpiGrid, StatBox, InfoTip, NoteBanner, FilterSelect, DataTable…), charts/
  theme/, lib/
```

## Where state lives

| State | Where | Rule |
| --- | --- | --- |
| Global filters | URL search params | Parsed and validated in `models/filters.ts`; unknown values fall back to defaults |
| Comparison window | Derived from filters | `resolveWindow()` returns current and previous range, adjustment factor, labels |
| Backend data | TanStack Query | Every key includes the filters and the data version |
| Panels, selections, drill focus | Zustand | In memory only |
| Anything in browser storage | Nowhere | Not allowed |

## Data flow

1. Page opens → `useFreshness` reads `/api/v1/freshness` → `dataVersion`.
2. A section's view-model builds a query from the URL filters and the resolved window
   (`from`, `to`, `prevFrom`, `prevTo`, …) and calls `dashboardService`.
3. `dashboardService` calls the backend, or the sample data when `VITE_API_BASE_URL` is empty.
4. The view-model turns metrics into display values (`formatValue`, `comparisonLine`, labels from `metricCatalog`).
5. The view renders. A new data version changes every query key, so visible sections refetch together.

## Decisions

| # | Decision | Why |
| --- | --- | --- |
| D1 | MVVM with one view-model hook per view | Views stay simple; logic is testable without React |
| D2 | Filters in the URL | Share a view by link; back/forward works |
| D3 | Sample data in the browser, switched by one env variable | Build and demo without the backend; same contract |
| D4 | Data version in every query key | One screen never mixes old and new data |
| D5 | One request per section | Sections load, fail and retry independently |
| D6 | No browser storage | Nothing about questions or people left on a shared machine |
| D7 | Labels and definitions in one catalogue | One place to agree wording; matches the metric dictionary |
| D8 | Colours only from tokens, checked by a script | Consistent look; dark mode or rebrand later in one file |
| D9 | Features not ready shown with TBD; features paused behind a boolean | Honest UI; easy to switch back on |
| D10 | Refresh off for now (`REFRESH_ENABLED = false`) | Requested; version read on page open only |
