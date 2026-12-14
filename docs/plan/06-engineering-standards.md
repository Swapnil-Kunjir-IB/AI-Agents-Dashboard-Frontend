# 6. Engineering standards (frontend)

> The binding version of these rules is the constitution, `.specify/memory/constitution.md`, which also adds
> test-first development and the quality gates `npm run test` and `npm run test:e2e`. If the two ever differ, the
> constitution wins.

## Code

- TypeScript strict; no `any` without a comment saying why.
- Layer rules from the architecture: views render, view-models prepare, models stay pure, only services fetch.
- One component or hook per file; file names match the export (`SummaryCard.tsx`, `useExecSummaryVM.ts`).
- A short doc comment on every exported component, hook, type and function, in plain English.
- Labels and definitions only in `models/metricCatalog.ts`; thresholds only in `models/domain.ts` (mirroring the
  backend's `dashboard.json`).
- Colours only from `theme/tokens.css` and `theme/chartColors.ts`.
- No browser storage, no secrets, no client names in sample data (example.com, generic names).
- No `console.log` left in committed code.

## Checks before every PR

| Command | Checks |
| --- | --- |
| `npm run typecheck` | Types across the project |
| `npm run check:colors` | No hard-coded colours outside the theme |
| `npm run build` | Both, then a production build |
| `npm run gen:api` (once the contract check exists) | Generated types match the backend contract |

Then look at the change in the browser in sample mode and live mode, with the console open.

## Git

- GitHub Flow: no direct commits to `main`.
- Branch: `{YYYYMMDD}/{your-name}/{brief-feature-description}`, e.g. `20261210/swapnil-kunjir/adoption-section`.
- One slice (see the roadmap) per PR where possible; the PR description names the slice, links the wireframe change
  and the backend PR if there is one, and includes a screenshot.
- `.env` is git-ignored; `.env.example` lists variable names only.

## AI-assisted work

- Plans and skills live in the repo (`docs/plan/`, `.claude/skills/`); start each slice from the plan.
- Never paste code or files containing secrets or credentials into an external AI assistant.
- Review generated code like any other code; the checks above apply.

## Definition of done (every slice)

- [ ] Matches the metric dictionary, UX spec and contract
- [ ] Loading, error, empty and not-available states handled
- [ ] (i) tips present and matching the dictionary
- [ ] Checks green; looked at in sample and live mode
- [ ] Wireframe updated (unless marked code only)
- [ ] Plan files updated if anything changed
