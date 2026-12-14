# Tasks: Operations

**Input**: [spec.md](spec.md), [plan.md](plan.md) · `[P]` parallel · `[US#]` user story

## Phase 1: Setup
- [ ] T001 Resolve the Source data freshness clarification (internal tables); record in spec

## Phase 2: Foundational
- [ ] T002 Operations labels in `src/models/metricCatalog.ts`; catalogue test extended to Operations keys
- [ ] T003 `OperationsPage` with `SECTIONS` index (no Early warnings) and `OpsSectionFrame` in `src/views/operations/`
- [ ] T004 `operationsStore` (open box, searches) in `src/stores/operationsStore.ts`

## Phase 3: User story 1, Issues (P1)
- [ ] T005 [US1] Unit tests first: `BOX_TEXT` labels, list params (search, cursor, focus), no disruptions box in `tests/unit/viewmodels/operations/useIssuesVM.test.ts`
- [ ] T006 [US1] `useIssuesVM` in `src/viewmodels/operations/useIssuesVM.ts`
- [ ] T007 [US1] `IssuesSection.tsx` tiles + `issueColumns.tsx` per box + DataTable with server paging and debounced search
- [ ] T008 [US1] E2E: each list opens; View navigates to the explorer with the conversation and question selected (explorer content verified in 006) in `tests/e2e/operations-issues.spec.ts`

## Phase 4: User story 2, drill-down (P1)
- [ ] T009 [US2] `useDrillBannerVM` and `DrillBanner.tsx` (text per focus kind, Clear)
- [ ] T010 [US2] E2E: cause, band and quality issue from Executive open the right list with banner in `tests/e2e/operations-drill.spec.ts`

## Phase 5: User story 3, performance and failures (P1)
- [ ] T011 [US3] Unit test first: time split shares add to 100% (rounding) in `tests/unit/viewmodels/operations/timeSplit.test.ts`
- [ ] T012 [P] [US3] Performance hook + section (medians, p95, handoff, split bar with four token colours)
- [ ] T013 [P] [US3] Failures and errors hook + section
- [ ] T014 [P] [US3] SQL health hook + section ("Returned no rows" reason)

## Phase 6: User story 4, consumption, usage, data health (P2)
- [ ] T015 [P] [US4] Consumption and cost (Copilot Credits with $ note)
- [ ] T016 [P] [US4] Usage patterns (heatmap rows: weekday | date)
- [ ] T017 [P] [US4] Source data freshness table (short name, full name tooltip, stalest first, search)
- [ ] T018 [P] [US4] Telemetry health and Release history
- [ ] T019 [P] [US4] Quality checks and review (not connected; "Regressions")
- [ ] T020 [US4] E2E: each section renders in sample mode with no console errors

## Phase 7: Polish
- [ ] T021 Empty, no-match and not-configured states
- [ ] T022 Wireframe matches; README updated

## Dependencies
003, 004 (drill source) → Phase 2 → US1 → US2 → US3, US4 (parallel inside) → Polish.
