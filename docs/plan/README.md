# Frontend plan: AI Agents Performance Overview

The plan for building the dashboard UI from scratch, step by step. Read the files in order: each one builds on the
one before, and nothing is coded until steps 1 to 5 are agreed.

| # | File | Answers | Agreed by |
| --- | --- | --- | --- |
| 1 | [01-product-brief.md](01-product-brief.md) | Who is it for, what must it answer, what is out of scope | Product owner |
| 2 | [02-metric-dictionary.md](02-metric-dictionary.md) | What every figure means, how it is worked out, which way is good | Business + data owner |
| 3 | [03-ux-spec.md](03-ux-spec.md) | Pages, sections, charts, filters, drill-downs, states | Product owner + design |
| 4 | [04-architecture.md](04-architecture.md) | Stack, folder layout, where state lives, how data flows | Tech lead |
| 5 | [05-api-contract.md](05-api-contract.md) | The endpoints and response shapes the UI depends on | Frontend + backend |
| 6 | [06-engineering-standards.md](06-engineering-standards.md) | Code rules, checks, branches, PRs | Tech lead |
| 7 | [07-roadmap.md](07-roadmap.md) | Phases and slices, each with tasks and acceptance criteria | Team |
| 8 | [08-change-process.md](08-change-process.md) | How a change request moves through documents, code and wireframe | Team |

## Spec-driven development layer

These files are the product-level references. The work itself follows spec-driven development:

- `.specify/memory/constitution.md`: the rules every feature must pass (replaces the rules in file 6).
- `specs/NNN-feature/spec.md`, `plan.md`, `tasks.md`: one folder per feature, one Jira story each
  (index in `specs/README.md`). File 7's phases map to features 001–007.
- `AGENTS.md` (Codex and others) and `CLAUDE.md` (Claude Code) point agents to both.

## How the plan is used

1. Steps 1 to 3 are written and signed off before any code. The v1 wireframe is drawn from them.
2. Step 5 (the contract) is agreed with the backend before either side builds. The frontend builds against sample
   data that follows the contract, so it never waits for the backend.
3. Step 7 is worked one slice at a time. A slice ends with a demo; feedback goes through step 8.
4. Every file is a living document: when something changes, the document changes first, then the code.

## Status markers used in these files

- `[ ]` planned · `[~]` in progress · `[x]` done
- **Decision** = agreed and recorded with its reason · **Open** = waiting for an answer
