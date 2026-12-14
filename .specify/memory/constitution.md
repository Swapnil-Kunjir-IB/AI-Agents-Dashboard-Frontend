# Constitution: AI Agents Performance Overview (frontend)

**Version**: 1.0.0 · **Ratified**: 2026-12-10 · **Last amended**: 2026-12-10

These principles apply to every feature in `specs/`. Each `plan.md` has a Constitution Check that must pass before
tasks are generated; a violation is either fixed or recorded in the plan's Complexity Tracking table with the reason
and approval. Amendments bump the version (MAJOR: a principle removed or redefined; MINOR: a principle added;
PATCH: wording) and are listed at the end.

## Core principles

### I. Spec before code (NON-NEGOTIABLE)
No production code without an approved `spec.md`, `plan.md` and `tasks.md` for the feature. Specs describe what and
why, never how; plans describe how. A change of behaviour changes the spec first (see Change control).

### II. One source of truth for every figure
Every figure's label, definition, unit, direction (`better`) and rule comes from `docs/plan/02-metric-dictionary.md`.
Labels and help text live only in `src/models/metricCatalog.ts`; thresholds only in `src/models/domain.ts`, mirroring
the backend's `config/dashboard.json`. A figure not in the dictionary is not built.

### III. Contract first
The UI depends only on the API contract (`docs/plan/05-api-contract.md`, generated types from the backend's
`contract/openapi.json` once available). Sample data returns exactly the contract's shapes. Every enum value the
backend can send exists in the frontend type before the backend sends it.

### IV. Layered MVVM
Views render and call one view-model hook. View-models prepare display values and never render. Models are pure
TypeScript with no React. Only `src/services/` talks to the backend. Dependencies point inward only.

### V. Test first for logic (NON-NEGOTIABLE)
Pure logic (filter parsing, comparison windows, formatting, comparison text, sample-data rules) is written test
first with Vitest: the test is written, fails, then the code makes it pass. Each user story has at least one
end-to-end check (Playwright) of its acceptance scenarios in sample mode.

### VI. Honest UI
A figure that cannot be computed shows its reason, never zero. A feature not built shows a TBD flag. A feature
paused is behind a boolean (`*_ENABLED`). No forecast, projection or estimate is shown as fact.

### VII. Privacy and security
Nothing is written to browser storage. No secrets in the frontend or in git (`.env` ignored, `.env.example` names
only). No client names in sample data (example.com addresses, generic names). Code containing secrets is never pasted
into an external AI assistant.

### VIII. Accessible and consistent
Colours only from theme tokens (checked by `npm run check:colors`). Trends never shown by colour alone (▲ ▼).
Real buttons and links, keyboard reachable, text contrast at least 4.5:1. Works from 1280 px wide.

### IX. Design and code move together
The v1 wireframe ("AI Operations Console – Wireframes") and the code show the same thing. Every change is made in
both unless its spec says "code only".

## Quality gates (every PR)

| Gate | Command |
| --- | --- |
| Unit tests | `npm run test` |
| End-to-end checks | `npm run test:e2e` |
| Types | `npm run typecheck` |
| Colours | `npm run check:colors` |
| Build | `npm run build` |
| Contract (once available) | `npm run gen:api` produces no diff |

## Workflow

1. `spec.md` (what and why): user stories with priorities, Given/When/Then scenarios, numbered requirements,
   edge cases, success criteria. Open questions marked `[NEEDS CLARIFICATION]`.
2. Clarify: every `[NEEDS CLARIFICATION]` answered and recorded in the spec's Clarifications section.
3. `plan.md` (how): technical context, Constitution Check, structure, data model, contracts used, decisions.
4. `tasks.md`: tasks with IDs, `[P]` for parallel, `[US#]` for the story, exact file paths; tests before code.
5. Analyze: spec, plan and tasks agree with each other and with this constitution.
6. Implement task by task; tick tasks as done; open a PR per feature (or per user story for large features).

## Change control

A change request updates, in order: metric dictionary or UX spec → API contract (if a shape changes) → the
feature's `spec.md` → `plan.md` → `tasks.md` → code → wireframe → change log in `docs/plan/08-change-process.md`.

## Governance

This constitution overrides other practices. Reviewers check the Constitution Check in every plan. Git: GitHub Flow,
branch `{YYYYMMDD}/{name}/{NNN-feature}`, no direct commits to `main`.

## Amendments

| Version | Date | Change |
| --- | --- | --- |
| 1.0.0 | 2026-12-10 | First version |
