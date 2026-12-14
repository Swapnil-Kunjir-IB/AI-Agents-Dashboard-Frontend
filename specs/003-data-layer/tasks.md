# Tasks: Data layer and sample mode

**Input**: [spec.md](spec.md), [plan.md](plan.md) · `[P]` parallel · `[US#]` user story

## Phase 1: Setup
- [ ] T001 [P] Contract types in `src/models/api.ts`, `reference.ts`, `executive.ts`, `operations.ts`, `operationsSections.ts`, `explorer.ts`
- [ ] T002 [P] Thresholds and targets mirroring `dashboard.json` in `src/models/domain.ts`

## Phase 2: Foundational
- [ ] T003 Unit tests first for `apiClient` (unwrap, ApiError from `{code,message}`, network error) in `tests/unit/services/apiClient.test.ts`
- [ ] T004 Implement `src/services/apiClient.ts`
- [ ] T005 Query keys with filters and data version in `src/services/queryKeys.ts`; unit test key uniqueness
- [ ] T006 `dashboardService` with one function per endpoint and the sample switch in `src/services/dashboardService.ts`
- [ ] T007 Query client (in-memory, retry 1, no focus refetch) in `src/app/queryClient.ts`

## Phase 3: User story 1, sample mode (P1)
- [ ] T008 [US1] Seeded turn generator (90+ days, generic names, example.com) in `src/services/mock/generator.ts`
- [ ] T009 [US1] Unit tests first: dictionary rules on hand-worked turns (DAU, MAU, stickiness, answered, failure cause, wait bands, credits cost, time split) in `tests/unit/mock/rules.test.ts`
- [ ] T010 [US1] Implement shared rules in `src/services/mock/rules.ts`
- [ ] T011 [P] [US1] Executive endpoints in `src/services/mock/executiveMock.ts`
- [ ] T012 [P] [US1] Operations summary, issues and sections in `operationsMock.ts`, `opsSectionsMock.ts`
- [ ] T013 [P] [US1] Explorer endpoints in `explorerMock.ts`; reference and overview in `reference.ts`
- [ ] T014 [US1] Unit test: no client names or non-example.com addresses in generated data in `tests/unit/mock/privacy.test.ts`
- [ ] T015 [US1] "Sample data" badge in `AppShell.tsx`

## Phase 4: User story 2, freshness (P1)
- [ ] T016 [US2] E2E first: data-up-to label, delayed badge, Refresh TBD while switched off in `tests/e2e/header-freshness.spec.ts`
- [ ] T017 [US2] `useFreshness` with `REFRESH_ENABLED = false` (no polling, no focus refetch, staleTime Infinity) in `src/viewmodels/useFreshness.ts`
- [ ] T018 [US2] Header freshness and refresh behaviour in `useAppShellVM.ts` and `AppShell.tsx`
- [ ] T019 [US2] Unit test: with the switch on, a new version triggers "New data loaded"

## Phase 5: User story 3, independent sections (P2)
- [ ] T020 [US3] `useSectionQuery` (loading, error message, retry) in `src/viewmodels/useSectionQuery.ts`
- [ ] T021 [US3] E2E: one failing section shows Try again while others load (sample error injection) in `tests/e2e/section-errors.spec.ts`

## Phase 6: Polish
- [ ] T022 README § API and refresh; `.env.example` comment
- [ ] T023 Performance check: every sample endpoint under 200 ms

## Dependencies
001, 002 → Phase 1–2 → US1 → US2, US3 (parallel) → Polish.
