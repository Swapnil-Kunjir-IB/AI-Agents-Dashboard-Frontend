# AGENTS.md: AI Agents Performance Overview (frontend)

Instructions for any coding agent (Codex, Claude Code, others). Claude Code loads this file through `CLAUDE.md`.

## How work is done here: spec-driven development

1. Read `.specify/memory/constitution.md` first. It overrides everything else.
2. Find the feature in `specs/README.md`. Work only from its `spec.md`, `plan.md` and `tasks.md`.
3. Do tasks in order, respecting dependencies; tests before code (constitution V). Tick each task in `tasks.md`.
4. If something in the spec is unclear or wrong, stop and ask. Never invent behaviour the spec doesn't state.
5. A change of behaviour updates the spec, plan and tasks first (constitution, Change control).

Product-level references the specs point to: `docs/plan/` (brief, metric dictionary, UX spec, architecture,
API contract, roadmap, change process).

## Project

- Vite + React 19 + TypeScript strict, TanStack Router / Query / Table, Zustand, shadcn/ui + Tailwind v4, Recharts.
- MVVM: `src/views` → `src/viewmodels` → `src/models`, `src/services`, `src/stores`.
- Sample mode when `VITE_API_BASE_URL` is empty; restart Vite after changing `.env`.

## Commands

```bash
npm install
npm run dev            # http://localhost:5173
npm run test           # Vitest
npm run test:e2e       # Playwright (sample mode)
npm run typecheck
npm run check:colors
npm run build
```

## Rules that are never broken

- No browser storage, no secrets in code, no client names in sample data.
- Labels only in `src/models/metricCatalog.ts`; colours only from `src/theme`.
- Views don't fetch, read the URL or compute; only `src/services` calls the backend.
- Branch `{YYYYMMDD}/{name}/{NNN-feature}`; never commit to `main`.
