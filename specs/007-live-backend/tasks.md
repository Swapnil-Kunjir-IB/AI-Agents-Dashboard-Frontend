# Tasks: Live backend connection

**Input**: [spec.md](spec.md), [plan.md](plan.md) · `[P]` parallel · `[US#]` user story

## Phase 1: Setup
- [ ] T001 Resolve how the contract file reaches the frontend (sibling path, submodule or URL); record in spec
- [ ] T002 Add `openapi-typescript`; `scripts/gen-api.mjs`; `npm run gen:api`

## Phase 2: User story 2, contract check (P1)
- [ ] T003 [US2] Drift test first: regenerate in memory, compare with committed file in `tests/unit/contract/drift.test.ts`
- [ ] T004 [US2] Generate `src/models/generated/api.ts`; commit
- [ ] T005 [US2] Redefine `src/models/api.ts`, `executive.ts`, `operations.ts`, `operationsSections.ts`, `explorer.ts`, `reference.ts` from generated types
- [ ] T006 [US2] Add `gen:api` diff check to CI

## Phase 3: User story 1, live data (P1)
- [ ] T007 [US1] Dev-only error detail in `apiClient.ts` (no bodies)
- [ ] T008 [US1] Live smoke e2e: every page and section renders against a local backend in `tests/e2e/live-smoke.spec.ts`
- [ ] T009 [US1] Side-by-side screenshots sample vs live for each section; differences logged as bugs

## Phase 4: User story 3, caching (P2)
- [ ] T010 [US3] Check 304 on repeat view and new version after reload (network log in e2e)

## Phase 5: Polish
- [ ] T011 README § Live mode, CORS note, contract workflow

## Dependencies
003–006 and backend endpoints → Phase 1 → US2 → US1 → US3 → Polish.
