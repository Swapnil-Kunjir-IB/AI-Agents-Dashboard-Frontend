# Implementation Plan: Conversation explorer

**Branch**: `{YYYYMMDD}/{name}/006-conversation-explorer` · **Spec**: [spec.md](spec.md)

## Summary
Four-column explorer over three endpoints, with server paging, search, filters, on-demand step details and deep links.

## Technical context
Uses 003 services; CollapsiblePanel and DataTable from 001; deep-link focus from 005 via `drillStore`.

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| III Contract first | ✅ | `/explorer/*` shapes |
| IV MVVM | ✅ | `useExplorerVM`; `ExplorerPage` renders |
| V Test first | ✅ | Flow ordering and deep-link selection tested first |
| VII Privacy | ✅ | No logging of content; store in memory only |

## Project structure
```
src/models/explorer.ts, span.ts, trace.ts, turn.ts
src/stores/explorerStore.ts                 selected conversation, question, step; collapsed columns
src/viewmodels/explorer/useExplorerVM.ts    lists, search (debounced), filters, selection, deep link
src/views/explorer/ExplorerPage.tsx         four columns
tests/unit/viewmodels/explorer/useExplorerVM.test.ts, tests/e2e/explorer.spec.ts
```

## Data model
`FlowStep { id, source: 'copilot' | 'handoff' | 'cristal', name, startMs, durationMs, status: 'ok' | 'error', error? }`;
`StepDetail { inputs: string | null, outputs: string | null }`.

## Contracts used
`GET /api/v1/explorer/conversations?search&user&outcome&usedIn&tool&cursor`, `/explorer/conversations/{id}`,
`/explorer/turns/{turnId}/flow` (details on demand).

## Design decisions
| Decision | Why |
| --- | --- |
| Inputs/outputs only on demand | They are large and sensitive |
| Columns instead of separate pages | Keeps context while drilling in |

## Complexity tracking
None.
