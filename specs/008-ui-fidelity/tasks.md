# Tasks: UI fidelity (addendum)

**Input**: [spec.md](spec.md), [plan.md](plan.md) · `[P]` parallel · `[US#]` user story

## Phase 1: Setup
- [ ] T001 Read `docs/plan/12-addendum-and-corrections.md`; list which of C1–C7 already affect code built so far
- [ ] T002 Mark spec 004 task T001 (FR-008) done with the answer in addendum C6

## Phase 2: Foundational
- [ ] T003 [P] Set palette, semantic and chart tokens to 09 § 1 in `src/theme/tokens.css` and `chartColors.ts`; style guide page shows them
- [ ] T004 [P] Set the type scale and sizes to 11 § 1 in `src/theme/index.css`, `PageContainer`, `KpiGrid`, chart grid
- [ ] T005 [P] Unit tests first for formats and the comparison line (11 § 4–5) in `tests/unit/lib/`; then fix `format.ts`, `metricFormat.ts`, `dates.ts`
- [ ] T006 Unit test: every key, label and definition in `metricCatalog.ts` equals 10 in `tests/unit/models/metricCatalog.test.ts`
- [ ] T007 Change the Issues counts call to `GET /api/v1/operations/issues` in `dashboardService.ts` (C3)

## Phase 3: User story 1, Summary / Full detail (P1)
- [ ] T008 [US1] Unit tests first for `pickKpis` and `useSectionMode`
- [ ] T009 [US1] `fullDetail` in `executiveStore`; `useSectionMode`, `pickKpis` and `PRIMARY` lists per section in `viewmodels/executive/`
- [ ] T010 [US1] Summary | Full detail `SegmentedControl` in `ExecSectionFrame`; each `*Section.tsx` hides its Full-only cards, options and charts (09 § 2)
- [ ] T011 [US1] "See … in Operations →" links for Experience, Reliability, Quality, Cost (C6)
- [ ] T012 [US1] E2E: switch one section, others unchanged; kept across pages; reset on reload in `tests/e2e/executive-views.spec.ts`

## Phase 4: User story 2, exact cards, charts and tables (P1)
- [ ] T013 [P] [US2] Executive cards, charts, subtitles and legends as in 10
- [ ] T014 [P] [US2] Operations sections, cards, charts and tables as in 10; remove Early warnings figures from Performance and Consumption (C4, C5)
- [ ] T015 [P] [US2] Issues `BOX_TEXT`, `issueColumns` and sort order as in 10
- [ ] T016 [P] [US2] Explorer filters, column contents and attribute list as in 10 and 11 § 9

## Phase 5: User story 3, colours, tooltips, clicks (P1)
- [ ] T017 [US3] Chart blocks: shared tooltip box, time-chart cursor, target and agent-update lines, weekend shading, link rows (09 § 3–4)
- [ ] T018 [US3] Per-chart tooltip text and "no data" wording in the view-models (09 § 3)
- [ ] T019 [US3] Where the time goes colours (C2); failure cause colours; heatmap shading
- [ ] T020 [US3] Drill banners on Operations and the explorer; View from Issues with "From Operations ›" and Back to Operations (C7)
- [ ] T021 [US3] E2E: the five drill-downs and View from Issues land on the right list or step in `tests/e2e/drill-downs.spec.ts`

## Phase 6: User story 4, layout, formats, messages (P2)
- [ ] T022 [P] [US4] Header, page tabs, toasts and error screen (11 § 2)
- [ ] T023 [P] [US4] Filter bar: fields, options, More / Fewer filters, chips, count line, custom range, This month note (11 § 3)
- [ ] T024 [P] [US4] Going well / Needs attention sentences, limits and empty text (11 § 6)
- [ ] T025 [P] [US4] Loading, empty and error text everywhere; table paging text (11 § 7–8)
- [ ] T026 [US4] Explorer: 300 ms search, folding and hints, filter change resets, drill-down landing (11 § 9)

## Phase 6b: User story 5, moving between pages (P1)
- [ ] T029 [US5] Check every move N1–N14 in `docs/plan/13-navigation.md` against `useDrill`, `useIssuesVM`, `useDrillBannerVM`, `explorerStore`, `drillStore`; fix differences
- [ ] T030 [US5] E2E: the five scenarios of user story 5 in `tests/e2e/navigation.spec.ts`

## Phase 6b: User story 5, moving between pages (P1)
- [ ] T029 [US5] Carry global filters on every move and scroll the destination to the top for chart clicks, links and View (13 § 1)
- [ ] T030 [US5] Drill-down to Issues box mapping, including Thumbs-down from users and wait-band ranges (13 § 2–3)
- [ ] T031 [US5] Explorer arrival: reset own filters, open first or given conversation and question, deepest failed step (13 § 4)
- [ ] T032 [US5] Back and Clear on both banners; page state kept across moves, lost on reload (13 § 2, § 5)
- [ ] T033 [US5] E2E for scenarios 1–5 in `tests/e2e/navigation.spec.ts`

## Phase 7: Polish
- [ ] T027 Keyboard and contrast pass (NFR-001, NFR-002)
- [ ] T028 Side-by-side review of every page and state with the built app (SC-001); record differences and fix

## Dependencies
001–006 → Phase 2 → US1, US2, US3 in parallel → US4, US5 → Polish.
