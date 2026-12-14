# Tasks: Foundation

**Input**: [spec.md](spec.md), [plan.md](plan.md) · Format: `[ID] [P?] [Story] Description` · `[P]` = can run in
parallel (different files, no dependency).

## Phase 1: Setup
- [ ] T001 Create Vite + React + TypeScript strict project; path alias `@/` → `src/` in `vite.config.ts`, `tsconfig.json`
- [ ] T002 [P] Add Tailwind CSS v4 and `src/theme/index.css`; init shadcn (`components.json`)
- [ ] T003 [P] Add Vitest + Testing Library (`vitest.config.ts`, `npm run test`) with one passing test in `tests/unit/smoke.test.ts`
- [ ] T004 [P] Add Playwright (`playwright.config.ts`, `npm run test:e2e`) with one passing test in `tests/e2e/smoke.spec.ts`
- [ ] T005 [P] Add `.env.example` (`VITE_API_BASE_URL=`), `.gitignore`, README "Run it"

## Phase 2: Foundational (blocks all stories)
- [ ] T006 Define palette, semantic and chart tokens in `src/theme/tokens.css`; chart colour map in `src/theme/chartColors.ts`
- [ ] T007 [P] Write `scripts/check-colors.mjs`; add `check:colors` to `npm run build`
- [ ] T008 [P] Unit test: every text token pair meets 4.5:1 contrast in `tests/unit/theme/contrast.test.ts`
- [ ] T009 Add shadcn primitives in `src/components/ui/` (button, badge, card, select, popover, tooltip, sonner, skeleton, input, label)

## Phase 3: User story 1, page frame and navigation (P1)
- [ ] T010 [US1] E2E test first: default route, tab switching, unknown path in `tests/e2e/navigation.spec.ts`
- [ ] T011 [US1] Router with `/executive`, `/operations`, `/explorer` and fallback in `src/app/router.tsx`
- [ ] T012 [US1] `AppShell` (title, header actions slot, tabs, filter bar slot, outlet) in `src/views/layout/AppShell.tsx`
- [ ] T013 [P] [US1] Empty pages `ExecutivePage.tsx`, `OperationsPage.tsx`, `ExplorerPage.tsx`
- [ ] T014 [US1] `ErrorScreen` for render errors in `src/views/layout/ErrorScreen.tsx`

## Phase 4: User story 2, consistent look (P1)
- [ ] T015 [P] [US2] Common components in `src/components/common/` (SectionCard, KpiGrid, StatBox, InfoTip, NoteBanner, PageContainer)
- [ ] T016 [P] [US2] Filter building blocks: FilterSelect, SegmentedControl, FilterChip
- [ ] T017 [P] [US2] DataTable (TanStack Table: sort, page) and CollapsiblePanel
- [ ] T018 [P] [US2] Chart blocks in `src/components/charts/`: ChartCard, TimeChart, BarList (per-row link buttons)
- [ ] T019 [US2] Style guide page showing every token and component in `src/views/pages/StyleGuidePage.tsx`
- [ ] T020 [US2] Unit tests for BarList row links and DataTable sorting in `tests/unit/components/`

## Phase 5: User story 3, honest header actions (P2)
- [ ] T021 [US3] E2E test first: each action shows TBD and a toast in `tests/e2e/header-actions.spec.ts`
- [ ] T022 [US3] `useAppShellVM` (download, share, refresh toasts) in `src/viewmodels/useAppShellVM.ts`
- [ ] T023 [US3] Header buttons with TBD badges in `AppShell.tsx`

## Phase 6: Polish
- [ ] T024 Keyboard pass: tab order and focus rings across the frame
- [ ] T025 Check frame at 1280 px and 1024 px; wrap header and tabs
- [ ] T026 Update wireframe if the frame differs; README updated

## Dependencies
Phase 1 → Phase 2 → US1 → US2 and US3 (parallel) → Polish.
