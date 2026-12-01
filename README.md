# AI Agents Performance Overview — dashboard UI

React app for observing the Copilot ↔ Cristal assistant: **Executive summary**, **Operations** and **Conversation explorer**, sharing one set of global filters. Follows the clickable wireframe: https://claude.ai/artifact/SAPRrWK1RVPjFR1PFecu64

## Run it

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev            # http://localhost:5173  (style guide: /style-guide)
npm run build          # colour check + type-check + production build
```

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` once the backend exists. Without it the app runs on in-browser sample data and shows a **Sample data** badge.

## Stack

| Concern | Choice |
| --- | --- |
| Build | Vite + React 19 + TypeScript (strict) |
| Routing and URL filters | TanStack Router (typed search params) |
| Server data | TanStack Query (in-memory cache only) |
| Tables | TanStack Table (explorer, Issues, freshness lists) |
| UI-only state | Zustand (no `persist`) |
| Components | shadcn/ui (Radix + Tailwind CSS v4) |
| Charts | Recharts, colours from `src/theme/chartColors.ts` |

## Folder structure (MVVM)

```
src/
  app/            providers, router (routes + global filter search params), query client
  models/         M: types and pure logic — filters + window resolution, API shapes, labels, e2e_trace_unified row
  services/       data access — dashboardService (HTTP or sample), apiClient, queryKeys
    mock/         in-browser sample data mirroring backend formulas; delete when the backend is live
  viewmodels/     VM: hooks that join URL filters, TanStack Query and Zustand into what a view shows
  stores/         Zustand stores for UI-only state
  views/          V: layout (AppShell, GlobalFilterBar, DrillBanner), executive/, operations/, explorer/ (one file per area), pages/
  components/
    ui/           shadcn/ui primitives (button, card, popover, dialog, toggle-group, badge, tooltip, sonner…)
    common/       app building blocks: SideRail + SideNav (left column), Panel, FigureStrip + FiguresTable, BreakdownBars,
                  ChipMenu / chipClass (filter chips), PillChoice, SegmentedControl, Definition (dotted label → meaning),
                  StatusDot, AgentUpdates, DataTable, SectionCard
    charts/       Recharts building blocks: ChartSwitch (tabs, range, legend), TimeChart, MonthSpendChart, Heatmap
  theme/          tokens.css (palette, semantic colours, chart colours), index.css (Tailwind + type scale), chartColors.ts
  lib/            cn(), dates, number formats
```

Rules of thumb:
- Views don't fetch, read the URL or compute metrics. They call one view-model hook.
- View-models don't render. Models don't import React.
- Only `services/` talks to the backend.

## State: where each thing lives

| State | Where | Why |
| --- | --- | --- |
| Global filters | URL search params (TanStack Router) | *Share this view* copies a link that opens the same view; back/forward works |
| Data from the backend | TanStack Query cache, in memory | Refresh invalidates it; nothing stored in the browser |
| Selected area, Day/Week, chart tab, explorer selection | Zustand, in memory (`executiveStore`, `operationsStore`, `explorerStore`, `drillStore`) | Lost on reload by design; saved preferences belong to the backend |

Nothing is written to localStorage, sessionStorage or IndexedDB.

## Layout (v2)

Every page has the same shape, taken from `AI_Agents_Performance_Overview_v2.html`:

- **Header**: title, *Updated … ago*, Refresh, Share this view (dialog with the link), Export ▾; filter chips (Assistant, View by, period or Agent/Version/Compare with, *vs previous …*, **+ Filter** for person, place, type of question and result); counts on the right; underline page tabs.
- **Left column**: one summary sentence, then a list of areas (dot = status, figure, status word, change or one-line description), then **Agent updates** for the period (always visible, so model changes are explained next to every chart).
- **Panel**: the selected area only. Four headline figures (select a name to read its definition), one chart at a time (tabs when an area has several), *More figures* and breakdowns side by side, then any list.
- Executive has five areas; Operations groups its eleven under Investigate / Health / Spend and use / Data and platform; the Conversation explorer lists conversations on the left and always has one selected.

## Colours and type

- All colours are defined once in `src/theme/tokens.css`: palette → semantic tokens → Tailwind classes (`text-good`, `bg-note-bg`, `border-border`…).
- Palette is the v2 design: blue = on track / good change, orange = needs attention / bad change, amber ring = watch, violet = agent updates.
- Type sizes are tokens too: `text-page-title`, `text-section-title`, `text-kpi`, `text-figure`, `text-lede`, `text-body`, `text-card-title`, `text-small`, `text-caption`, `text-overline`.
- Charts take colours from `chartColors.ts`, which points at the same CSS variables.
- `npm run check:colors` (part of `build`) fails if a hex/rgb/hsl colour appears outside `src/theme`.
- Everything is rendered on the **Style guide** page: `/style-guide`.

## shadcn/ui

Components in `src/components/ui` are the standard shadcn "new-york" sources, added by hand because the shadcn registry isn't reachable from the machine they were written on. `components.json` is configured, so on a machine with access you can add more with `npx shadcn@latest add <component>`.

## Filters → backend

The UI resolves the period or version into dates and sends one query object (`models/api.ts → DashboardQuery`) with every request:

| Filter | Query field | Column in e2e_trace_unified |
| --- | --- | --- |
| Assistant | `assistant` | agent_name (Cristal now; EWI later, own measures) |
| Period / version | `from`, `to`, `prevFrom`, `prevTo` | request_time |
| Used in | `channel` | channel |
| Find a person | `person` | user_name, user_email |
| Type of question | `type` | uses_databricks (C = true) |
| Result | `result` | state = 'OK' |

The backend owns every formula (trust score, cost, failure rules). `services/mock/rules.ts` mirrors them only so sample numbers match the wireframe.

## API and refresh strategy

All endpoints are under `/api/v1`, answer `{ data, meta: { dataVersion, dataThrough, generatedAt } }`, and take the filter query above. Types: `src/models/api.ts`, `src/models/executive.ts`.

| Call | Returns |
| --- | --- |
| `GET /freshness` | `{ dataVersion, dataThrough, lastLoadedAt, status }` — checked every 5 minutes |
| `GET /meta` | Filter options, releases (with notes), first/last date |
| `GET /overview` | Questions, conversations, active users, failed — current and comparison |
| `GET /executive/summary` | Per area: figure, previous figure, status and target (cost also spent so far), plus inputs for the summary sentence |
| `GET /executive/adoption?granularity&count` | Figures, use over time, tools, data areas |
| `GET /executive/quality` | Figures, trust trend (daily under 21 days, weekly above), issues, targets, latest quality check |
| `GET /executive/experience?granularity&questionType` | Figures, wait trend, waiting-time bands |
| `GET /executive/reliability?granularity` | Figures, answered vs failed, failure causes |
| `GET /executive/cost?granularity` | Figures, this month's daily spend + forecast + budget, cost by service, cost per question |

How data stays fresh:
- The pipeline updates the summary tables with **only new traces** every 30–60 minutes and writes a new `dataVersion`.
- The backend reads **the full window** from the summary tables and caches each answer against `dataVersion`.
- The browser checks `/freshness` every 5 minutes. Every query key includes `dataVersion`, so a new version makes the sections on screen refetch in full; nothing happens otherwise. **Refresh** does the same check and says "Already up to date" when nothing changed.
- Each figure comes back as `{ value, previous, unit, better, scalable }`; the UI formats it and writes the comparison line (`src/lib/metricFormat.ts`).

Operations › Issues:

| Call | Returns |
| --- | --- |
| `GET /operations/summary` | Left column of Operations: questions, failed, waiting for review, and per area a figure, status and one line |
| `GET /operations/issues` | Counts for the nine boxes + disruption summary |
| `GET /operations/issues/{box}?search&cursor&limit&focusKind&focusValue&focusLo&focusHi` | One list, 50 rows at a time; search and drill-down focus applied on the server. Question text is null for roles that may not see content |

Operations sections (each takes the filter query; types in `src/models/operationsSections.ts`):

| Call | Returns |
| --- | --- |
| `GET /operations/early-warnings?granularity` | Prompt size, busiest hour, concurrency, throttling |
| `GET /operations/performance?granularity` | Median / 95th percentile wait, where the time goes, slowest steps |
| `GET /operations/failures?granularity` | Failure figures, failures by cause, where it broke |
| `GET /operations/sql-health` | Right first time, failed / retried / empty / slow queries, why queries fail |
| `GET /operations/quality-checks` | Latest nightly check, review backlog, nightly results, review progress |
| `GET /operations/consumption?granularity` | Calls and tokens per question, wasted spend, Copilot vs Cristal cost |
| `GET /operations/usage?rows=weekday\|date` | Busy-times heatmap, busiest hour/day, channel split, data areas |
| `GET /operations/data-freshness` | Table list from Unity Catalog `last_altered` with questions using each |
| `GET /operations/telemetry?granularity` | Trace linking, joined feedback/quality, storage size, growth and cost |
| `GET /operations/releases` | Every agent version with its key figures |

On Operations, the line under a figure is its description (`note`); when there is none, the comparison with the previous period shows instead. Figures that need a data source not connected yet carry a `badge` (e.g. "Needs Copilot Studio billing").

Conversation explorer (types in `src/models/explorer.ts`); each level loads only when opened:

| Call | Returns |
| --- | --- |
| `GET /explorer/conversations?search&user&outcome&channel&tool&focusKind&focusValue&cursor&limit` | Conversations, newest first, 50 at a time, plus how many have a problem. Search covers person, email, question text, conversation and trace IDs |
| `GET /explorer/conversations/{id}` | Every question in the conversation, with outcome, wait, tool, feedback, trust score, how the Cristal trace was matched and trace IDs |
| `GET /explorer/turns/{turnId}/flow` | The end-to-end steps (Copilot + Cristal spans) with timings, inputs/outputs and attributes |

Question, answer and step inputs/outputs come back null for roles that may not see content; the UI shows "Restricted".

Drill-downs: selecting a bar on "What went wrong", "Most common issues" or "How long people wait" opens Operations with that focus; "Which tools Copilot used" and "Most-asked-about data" open the Conversation explorer. **View** on any Operations list opens that conversation at that question, with the failing step selected. The focus lives in `stores/drillStore.ts` and shows as a banner with a way back; arriving with a drill-down clears the explorer's own filters so the target is always visible.

## Build plan

1. Foundation: project, page frame, global filters, theme, common components ✅
2. Executive summary ✅
3. Operations ✅
4. Conversation explorer ✅
4b. v2 layout (left column + one panel per area), branch `20251201/swapnil-kunjir/version2` ✅
5. Real data source (backend endpoints + mapping)
