# Tasks: Conversation explorer

**Input**: [spec.md](spec.md), [plan.md](plan.md) · `[P]` parallel · `[US#]` user story

## Phase 1: Foundational
- [ ] T001 [P] Explorer types in `src/models/explorer.ts`, `span.ts`, `trace.ts`, `turn.ts`
- [ ] T002 [P] `explorerStore` in `src/stores/explorerStore.ts`
- [ ] T003 Four-column layout with collapsible columns in `src/views/explorer/ExplorerPage.tsx`

## Phase 2: User story 1, find a conversation (P1)
- [ ] T004 [US1] Unit tests first: search debounce, filter params, paging in `tests/unit/viewmodels/explorer/useExplorerVM.test.ts`
- [ ] T005 [US1] Conversations list in `useExplorerVM.ts` and column 1
- [ ] T006 [US1] E2E: search a person; Outcome = Failed narrows the list

## Phase 3: User story 2, end to end (P1)
- [ ] T007 [US2] Unit test first: flow steps ordered by start; handoff placed between Copilot call and Cristal; missing trace message
- [ ] T008 [US2] Questions column and flow column
- [ ] T009 [US2] Step details on demand (request only on selection) with scrollable monospaced box and copy
- [ ] T010 [US2] E2E: select question → flow; select step → details request fired once

## Phase 4: User story 3, deep links (P1)
- [ ] T011 [US3] Deep-link selection from `drillStore` (conversation + question), scroll into view, outside-filters note
- [ ] T012 [US3] E2E: View from each Operations list lands on the right question

## Phase 5: Polish
- [ ] T013 Keyboard navigation between columns; collapsed column labels
- [ ] T014 Wireframe matches; README updated

## Dependencies
003, 005 (deep links) → Phase 1 → US1 → US2 → US3 → Polish.
