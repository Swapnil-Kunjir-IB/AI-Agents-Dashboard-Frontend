# Tasks: Global filters and comparison

**Input**: [spec.md](spec.md), [plan.md](plan.md) · `[P]` parallel · `[US#]` user story

## Phase 1: Setup
- [ ] T001 Stub filter options (firstDate, lastDate, channels, people) in `src/services/mock/reference.ts`

## Phase 2: Foundational
- [ ] T002 [P] Unit tests first for date helpers (labels, firstOfMonth, lastOfMonth, monthName, isoOf round trip, leap year) in `tests/unit/lib/dates.test.ts`
- [ ] T003 Implement `src/lib/dates.ts` until T002 passes
- [ ] T004 Unit tests first for `parseFilters` (defaults, invalid values, version view off) in `tests/unit/models/filters.parse.test.ts`
- [ ] T005 Implement `Filters`, `DEFAULT_FILTERS`, `FILTER_LABELS`, `parseFilters`, `VERSION_VIEW_ENABLED` in `src/models/filters.ts`
- [ ] T006 Wire `validateSearch` to `parseFilters` in `src/app/router.tsx`; tab links keep search params

## Phase 3: User story 1, period and comparison (P1)
- [ ] T007 [US1] Unit tests first for `resolveWindow`: the five acceptance scenarios and every edge case in the spec, in `tests/unit/models/filters.window.test.ts`
- [ ] T008 [US1] Implement `resolveWindow` (cur, prev, scale, cmpLabel, periodText, rangeText, cmpNote) in `src/models/filters.ts`
- [ ] T009 [US1] `useGlobalFilters` returns filters, options, window and query params in `src/viewmodels/useGlobalFilters.ts`
- [ ] T010 [US1] Assistant and Period selects, custom range inputs, comparison note in `src/views/layout/GlobalFilterBar.tsx`
- [ ] T011 [US1] E2E: select each period; check range text and the This month note in `tests/e2e/filters.spec.ts`

## Phase 4: User story 2, narrowing filters (P1)
- [ ] T012 [US2] `useFilterBarVM`: More filters, chips, remove chip, Reset, count line in `src/viewmodels/useFilterBarVM.ts`
- [ ] T013 [US2] More filters popover (Channel, Person type-ahead, Question type, Result) and chips in `GlobalFilterBar.tsx`
- [ ] T014 [US2] Unit tests for chip list and reset in `tests/unit/viewmodels/useFilterBarVM.test.ts`
- [ ] T015 [US2] E2E: add a chip, remove it, Reset in `tests/e2e/filters.spec.ts`

## Phase 5: User story 3, share and revisit (P2)
- [ ] T016 [US3] E2E: copied URL reproduces filters; Back restores; invalid value falls back; tab switch keeps filters in `tests/e2e/filters-url.spec.ts`

## Phase 6: Polish
- [ ] T017 Keyboard and screen reader labels on every filter control
- [ ] T018 Same filter bar and note in the wireframe; README § Filters updated

## Dependencies
001 done → Phase 1–2 → US1 → US2 → US3 → Polish. T002/T004 can run in parallel.
