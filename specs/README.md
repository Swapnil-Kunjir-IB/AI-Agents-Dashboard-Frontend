# Feature specs

One folder per feature, built in this order. Each folder is one Jira story: the spec's user stories are the story's
acceptance criteria, and `tasks.md` gives the sub-tasks.

| # | Feature | Jira story | Depends on | Status |
| --- | --- | --- | --- | --- |
| 001 | [Foundation](001-foundation/spec.md): project, theme, components, page frame | _[KEY]_ | – | Draft |
| 002 | [Global filters and comparison](002-global-filters/spec.md) | _[KEY]_ | 001 | Draft |
| 003 | [Data layer and sample mode](003-data-layer/spec.md) | _[KEY]_ | 001, 002 | Draft |
| 004 | [Executive summary](004-executive-summary/spec.md) | _[KEY]_ | 003 | Draft |
| 005 | [Operations](005-operations/spec.md) | _[KEY]_ | 003, 004 (drill-down) | Draft |
| 006 | [Conversation explorer](006-conversation-explorer/spec.md) | _[KEY]_ | 003, 005 (deep links) | Draft |
| 007 | [Live backend connection](007-live-backend/spec.md) | _[KEY]_ | 003–006, backend API | Draft |

Status: Draft → Clarified → Planned → Tasks ready → In progress → Done.

## Files in each folder

| File | Holds | Jira |
| --- | --- | --- |
| `spec.md` | What and why: user stories (P1, P2…), Given/When/Then scenarios, requirements FR-xxx, edge cases, success criteria, clarifications | Story description and acceptance criteria |
| `plan.md` | How: technical context, Constitution Check, files and components, data model, contracts, decisions | Linked in the story |
| `tasks.md` | T-numbered tasks with `[P]` (parallel), `[US#]` (user story), file paths; tests first | Sub-tasks |

## Shared references

- Constitution: `.specify/memory/constitution.md`
- Product brief, metric dictionary, UX spec, architecture, API contract, change process: `docs/plan/`
