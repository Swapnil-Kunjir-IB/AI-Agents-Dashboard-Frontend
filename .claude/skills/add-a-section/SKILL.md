---
name: add-a-section
description: Add or change a section, card or chart on the Executive or Operations page following the MVVM layout (model, service, view-model, view, sample data).
---

# Add or change a section

Work from the data inwards to the view. Each step has one home.

## 1. Model (`src/models/`)

- Response type in `executive.ts`, `operations.ts` or `operationsSections.ts`, matching the backend schema exactly.
- New figure keys: label and `info` text in `metricCatalog.ts`.

## 2. Service (`src/services/`)

- Endpoint in `dashboardService.ts` (HTTP) and the same function in `mock/` (sample data).
- Query key in `queryKeys.ts`; it must include the filters and the data version.

## 3. View-model (`src/viewmodels/executive/` or `viewmodels/operations/`)

- One hook per section: `useXxxVM()`. Executive: use `useExecQuery` from `executive/shared.ts`. Operations: add the
  hook to `operations/useOpsSectionsVM.ts`, which uses its `useOpsSection(name, params)`. Both apply the filters and
  data version.
- Turn metrics into what the view shows: `toKpi`, `comparisonLine` (handles previous period and per-day adjustment),
  `formatValue`. Drill-downs through `useDrill()`.
- Return `loading`, `error`, `retry` and plain display values. No JSX here.

## 4. View (`src/views/executive/` or `views/operations/sections/`)

- Wrap in `ExecSectionFrame` or `OpsSectionFrame`; use `components/common` (KpiGrid, StatBox, SectionCard, InfoTip)
  and `components/charts`.
- Call only the view-model hook. No fetching, no URL reading, no maths.
- Add the section to its page (`ExecutivePage.tsx` or the `SECTIONS` list in `OperationsPage.tsx`).

## 5. Check

Run the `frontend-checks` skill, then make the same change in the v1 wireframe unless it is code only.

## Patterns already in use

| Need | Use |
| --- | --- |
| Figure not available yet | `unavailableReason` on the metric; the card shows the reason |
| Section not connected | `notice` / `notConnected` on the frame |
| Feature not built yet | Button with a `TBD` badge and a toast saying it isn't available |
| Feature switched off | A boolean in the model (`VERSION_VIEW_ENABLED`, `REFRESH_ENABLED`) |
