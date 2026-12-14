# 7. Roadmap: phases and slices

> Each phase is specified in detail as a feature under `specs/`: Phase 1 → 001 Foundation, 002 Global filters,
> 003 Data layer · Phase 2 → 004 · Phase 3 → 005 · Phase 4 → 006 · Phase 5 → 007. Work from the feature's
> `tasks.md`; this file stays the high-level order.

Built one slice at a time. A slice is small enough for one PR, ends with something visible, and is demoed before
the next starts. Every slice meets the definition of done in [06-engineering-standards.md](06-engineering-standards.md).

## Phase 0: Agree before building

| # | Slice | Output | Acceptance |
| --- | --- | --- | --- |
| 0.1 | Product brief | `01-product-brief.md` | Product owner signs off the 13 questions and the scope |
| 0.2 | Metric dictionary | `02-metric-dictionary.md` | Business and data owner agree every Executive figure; Operations figures reviewed |
| 0.3 | Wireframe v1 | Design canvas + `03-ux-spec.md` | Every page, section and state drawn; review comments closed |
| 0.4 | Architecture and standards | `04-architecture.md`, `06-engineering-standards.md` | Tech lead agrees stack and rules |
| 0.5 | API contract | `05-api-contract.md` | Frontend and backend agree endpoints and shapes |

## Phase 1: Foundation

| # | Slice | Tasks | Acceptance |
| --- | --- | --- | --- |
| 1.1 | Project setup | Vite + React + TS strict, Tailwind v4, shadcn init, path aliases, `.env.example`, README | `npm run build` passes; blank page loads |
| 1.2 | Theme | `tokens.css` (palette, semantic, chart colours), type scale, `check-colors` script, style guide page | Style guide shows every token and component; colour check passes |
| 1.3 | Common components | SectionCard, KpiGrid, StatBox, InfoTip, NoteBanner, FilterSelect, SegmentedControl, FilterChip, DataTable, CollapsiblePanel | Each shown on the style guide with all states |
| 1.4 | Chart building blocks | ChartCard, TimeChart, BarList (with per-row links), chart colours | Charts render sample series; tooltips and legends work |
| 1.5 | Page frame and routing | AppShell, page tabs, router with typed search params | Three empty pages; tab switch keeps filters in the URL |
| 1.6 | Global filters | `models/filters.ts` (parse, defaults, labels), `resolveWindow()` incl. this month vs. last month, GlobalFilterBar, chips, Reset, comparison note | Every period gives the right current and previous range (unit-checked); URL round-trips |
| 1.7 | Data layer | `apiClient`, `dashboardService` with sample switch, `queryKeys` with data version, `useFreshness` (`REFRESH_ENABLED`), header freshness | Sample mode on empty env; "Data up to …" shown |
| 1.8 | Sample data | `services/mock/` generating realistic turns (example.com names) and applying the dictionary rules | Counts plausible; no client names |

## Phase 2: Executive summary

| # | Slice | Acceptance |
| --- | --- | --- |
| 2.1 | Executive page skeleton + `ExecSectionFrame` (title, question, notice, ops link) | Five empty sections in order |
| 2.2 | Adoption | DAU, MAU (with "30 days to …"), stickiness, new users, conversations, questions; three charts |
| 2.3 | User experience | KPIs; wait trend; wait bands that open Slow answers |
| 2.4 | Answered without errors | Answered share, failed as N / M, ended after a problem; causes that open Failed questions |
| 2.5 | Cost incurred | Cost incurred, per question, per user, split; three charts; credits-based Copilot cost |
| 2.6 | Answer quality & trust | Shape built; "Quality checks aren't connected yet" notice until data exists |
| 2.7 | Summary | Five cards with target, change and status; Going well / Needs attention; title with period |

## Phase 3: Operations

| # | Slice | Acceptance |
| --- | --- | --- |
| 3.1 | Page with section index + `OpsSectionFrame` | Index scrolls to sections |
| 3.2 | Issues: tiles and tables | Eight lists; search, sort, paging; View opens the explorer |
| 3.3 | Drill-down from Executive | Banner with focus and Clear; correct list filtered |
| 3.4 | Performance | Median, p95, time split adding to 100% (four distinct colours), load figures |
| 3.5 | Failures and errors; SQL health | Figures and charts; "not available yet" where data is missing |
| 3.6 | Consumption and cost | Copilot Credits with $ note; Cristal calls and tokens |
| 3.7 | Usage patterns | Heatmap by weekday or date; busiest hour and weekday |
| 3.8 | Source data freshness; Telemetry health; Release history | Short table names, full name in tooltip; stale flags |
| 3.9 | Quality checks and review | Shape built; not connected notice; "Regressions" label |

## Phase 4: Conversation explorer

| # | Slice | Acceptance |
| --- | --- | --- |
| 4.1 | Conversations column with search and filters | Paged list; filters User, Outcome, Used in, Tool used |
| 4.2 | Questions column | Result and wait per question |
| 4.3 | End-to-end flow | Copilot, handoff and Cristal steps with durations |
| 4.4 | Step details | Inputs and outputs loaded on demand |
| 4.5 | Deep links | Opening from Issues lands on the right conversation and question |

## Phase 5: Live data

| # | Slice | Acceptance |
| --- | --- | --- |
| 5.1 | Contract check | `gen:api` from the backend's `contract/openapi.json`; models built on generated types |
| 5.2 | Switch to live per page | Same layout and labels as sample mode; errors shown per section |
| 5.3 | Caching behaviour | Data version keys; 304s on repeat views; no stale mix after a pipeline run |

## Phase 6: Review and hardening

| # | Slice | Acceptance |
| --- | --- | --- |
| 6.1 | Review round with stakeholders | Feedback captured as change requests (step 8) |
| 6.2 | Apply agreed changes | Each in documents, code and wireframe |
| 6.3 | Accessibility and responsiveness pass | Keyboard, contrast, 1280 px and narrower |
| 6.4 | Standalone wireframe export | One HTML file for sharing |

## Phase 7: Production readiness (after first release)

- [ ] Sign-in (Entra ID via the backend) and role-based hiding of question and answer text
- [ ] Download and Share this view; remove TBD flags
- [ ] Refresh back on (`REFRESH_ENABLED = true`) when agreed
- [ ] Version view once release dates exist
- [ ] Hosting and environment configuration
