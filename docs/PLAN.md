# AI Agents Performance Overview: delivery plan (frontend)

The plan the UI is built and changed against. Status reflects the code on this branch; update it in the same PR as
the work it describes. The backend plan and the API contract are in `AI-Agents-Dashboard-Backend/docs/PLAN.md`.

## 1. Goal

A dashboard with three pages over the same global filters:

| Page | For | Answers |
| --- | --- | --- |
| Executive summary | Leadership | Adoption, answer quality, user experience, answered without errors, cost incurred |
| Operations | Support and engineering | Issues and their lists, where time goes, failures, SQL health, consumption, usage, data freshness, telemetry, releases |
| Conversation explorer | Support | Conversations → questions → end-to-end flow → step details |

Every Executive figure links to the Operations list or explorer view behind it.

## 2. Design source

The v1 wireframe ("AI Operations Console – Wireframes", design canvas, `project/Main.dc.html`) is the agreed
design for `main`. Every change is made in both the code and the wireframe unless it is marked "code only".
A standalone copy of the wireframe can be exported as one HTML file for sharing.

## 3. Architecture (MVVM)

```
views/        V: React components; call one view-model hook, render, nothing else
viewmodels/   VM: join URL filters, TanStack Query and Zustand into what a view shows
models/       M: types and pure logic (filters and comparison windows, metric labels, API shapes); no React
services/     the only code that talks to the backend (dashboardService, apiClient, queryKeys); mock/ = sample data
stores/       Zustand, UI-only state, in memory
components/   ui/ (shadcn), common/ (app building blocks), charts/ (Recharts)
```

| State | Where |
| --- | --- |
| Global filters | URL search params (shareable, back/forward works) |
| Backend data | TanStack Query, in memory, keyed by `dataVersion` |
| Panels and toggles | Zustand, in memory |

Nothing is written to browser storage.

## 4. Filters and comparison

- Every request sends `from`, `to`, `prevFrom`, `prevTo` and the other global filters.
- Today, last 7 / 14 / 30 days and custom ranges are compared with the same number of days just before.
- This month is compared with all of last month; totals are adjusted per day and a note under the filter bar says so.
- "Today" is the latest day with data.
- The Summary title shows the period and its dates; the MAU card says which 30 days it covers.

## 5. Data and refresh

- `VITE_API_BASE_URL` empty → sample mode (in-browser data mirroring the backend formulas); set → live backend.
- Data version read from `/api/v1/freshness`; a new version changes every query key, so visible sections refetch.
- `REFRESH_ENABLED` in `src/viewmodels/useFreshness.ts`: currently `false` (version read once on page open, Refresh
  button flagged TBD). `true` restores the 5-minute check and the Refresh button.

## 6. Build phases

Each phase ends with the type check clean and the page checked in the browser in sample and live mode.

| # | Phase | Delivers | Status |
| --- | --- | --- | --- |
| 1 | Foundation | Vite + React + TS, router with URL filters, theme tokens, shadcn, common components, page frame | ✅ |
| 2 | Executive summary | Summary cards, Going well / Needs attention, five sections with charts | ✅ |
| 3 | Operations | Issues with lists, ten sections, drill-down from Executive | ✅ |
| 4 | Conversation explorer | Four-column flow: conversations, questions, end-to-end flow, step details | ✅ |
| 5 | Live data | Service layer to the FastAPI backend, data version, sample mode switch | ✅ |
| 6 | Review feedback | Same list as the backend plan, phase 8, made in code and wireframe | ✅ |
| 7 | Production readiness | Sign-in, Download and Share this view (now TBD), refresh back on, hosting | Next |

## 7. Definition of done (every change)

1. Views don't fetch, read the URL or compute figures; view-models don't render; models don't import React.
2. Labels and help text in `models/metricCatalog.ts`; colours only from theme tokens (`npm run check:colors`).
3. Sample data in `services/mock/` follows the same formula as the backend.
4. Type check clean (`npm run typecheck`).
5. Wireframe updated, unless marked code only.
6. Branch `{YYYYMMDD}/{name}/{feature}`, PR to main.

## 8. Open items

- Executive sections link "See … in Operations →" in code but not in the wireframe: align one way.
- Download and Share this view: build, then remove the TBD flags.
- Turn refresh back on when agreed.
- Version view (`VERSION_VIEW_ENABLED`) once release dates exist.
