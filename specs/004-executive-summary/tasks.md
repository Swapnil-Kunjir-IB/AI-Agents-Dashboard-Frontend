# Tasks: Executive summary

**Input**: [spec.md](spec.md), [plan.md](plan.md) · `[P]` parallel · `[US#]` user story

## Phase 1: Setup
- [ ] T001 Resolve FR-008 with the product owner; record the answer in spec Clarifications

## Phase 2: Foundational
- [ ] T002 Unit tests first for `formatValue` and `comparisonLine` (up/down/none, same value, no previous, scaled totals with note, unavailable reason) in `tests/unit/lib/metricFormat.test.ts`
- [ ] T003 Implement `src/lib/metricFormat.ts`
- [ ] T004 [P] Executive labels and definitions in `src/models/metricCatalog.ts`; unit test that every Executive dictionary key has a catalogue entry in `tests/unit/models/metricCatalog.test.ts`
- [ ] T005 `useExecContext`, `useExecQuery`, `toKpi`, `useDrill` in `src/viewmodels/executive/shared.ts`
- [ ] T006 `ExecSectionFrame` (title, question, notice, ops link) and `ExecutivePage` order in `src/views/executive/`

## Phase 3: User story 1, Summary (P1)
- [ ] T007 [US1] Unit tests first: tile wording per status, MAU caption with end date, title with period, problem lines, Going well max 4, Needs attention problems + max 2 in `tests/unit/viewmodels/executive/useExecSummaryVM.test.ts`
- [ ] T008 [US1] `useExecSummaryVM` in `src/viewmodels/executive/useExecSummaryVM.ts`
- [ ] T009 [US1] `SummaryCard` (five cards, two lists, unavailable style) in `src/views/executive/SummaryCard.tsx`
- [ ] T010 [US1] E2E: scenarios 1–5 in `tests/e2e/executive-summary.spec.ts`

## Phase 4: User story 2, Adoption (P1)
- [ ] T011 [P] [US2] `useAdoptionVM` (six tiles, use over time, tools, data areas) + unit test
- [ ] T012 [US2] `AdoptionSection.tsx`; data area tooltip with full table name
- [ ] T013 [US2] E2E: This month shows adjusted New users line

## Phase 5: User story 3, Experience and reliability (P1)
- [ ] T014 [P] [US3] `useExperienceVM` (tiles, trend, wait bands with drill) + unit test
- [ ] T015 [P] [US3] `useReliabilityVM` (answered, failed N / M, ended after problem, causes with drill) + unit test
- [ ] T016 [US3] `ExperienceSection.tsx`, `ReliabilitySection.tsx`
- [ ] T017 [US3] E2E: band → Slow answers with banner; cause → Failed questions; no disruptions or outage days shown

## Phase 6: User story 4, Cost (P1)
- [ ] T018 [US4] `useCostVM` (tiles, split text, cost incurred series, cost per question drill) + unit test
- [ ] T019 [US4] `CostSection.tsx` (Cost incurred bars, Cost by service with Cristal breakdown tooltip, Cost per question)
- [ ] T020 [US4] Unit test: no label in Cost contains forecast, projection, estimate or budget

## Phase 7: User story 5, Answer quality (P2)
- [ ] T021 [US5] `useQualityVM` (notConnected notice, trust tiles, trend, breakdown, issues drill) + unit test
- [ ] T022 [US5] `QualitySection.tsx` with highlighted notice

## Phase 8: Polish
- [ ] T023 Loading skeletons and error states for each section; e2e for one failing section
- [ ] T024 Wireframe matches (Summary, sections, labels); README updated
- [ ] T025 Accessibility pass: (i) tips keyboard-reachable; trends with ▲ ▼

## Dependencies
003 → Phase 2 → US1 → US2–US4 in parallel → US5 → Polish.
