# 12 · Addendum and corrections (read this first)

The documents sent earlier stay as they are. This addendum lists what was missing from them and what in them was
wrong. Where an earlier document and this addendum disagree, **this addendum and the files it lists win**. All of it
was checked against the built app, so a rebuild that follows it looks and behaves the same.

## 1. New documents

| File | What it adds |
| --- | --- |
| [09-visual-and-interaction.md](09-visual-and-interaction.md) | Colour values (palette, what each colour is for, chart colours, status tags), the Executive **Summary / Full detail** switch, chart hover and tooltip text, what can be clicked and where it goes, keyboard and touch |
| [10-screen-inventory.md](10-screen-inventory.md) | Every card, chart and table on every page, with exact names, ⓘ definitions, view (Summary / Full), table columns and order; what is built but hidden |
| [11-layout-text-and-behaviour.md](11-layout-text-and-behaviour.md) | Sizes and type scale, header, page tabs, filter bar, number and date formats, the comparison line wording, Going well / Needs attention rules, loading / empty / error text, tables, explorer behaviour, what is kept in the URL |
| [13-navigation.md](13-navigation.md) | Every way to move between pages (tabs, chart rows, Operations links, View, Back, Clear), what the target opens with, what is kept or reset, browser Back and copied links |
| [13-navigation-between-pages.md](13-navigation-between-pages.md) | Every way to move between Executive, Operations and the explorer: what carries over, which list or question opens, banners, Back and Clear, what each page remembers |
| [`specs/008-ui-fidelity/`](../../specs/008-ui-fidelity/spec.md) | The spec, plan and tasks for closing these gaps, in the same Spec Kit format as 001–007 |

Read them in this order: 12 (this file) → 10 → 09 → 13 → 11 → spec 008.

## 2. Corrections to documents already sent

| # | Document and place | Sent text | Correct |
| --- | --- | --- | --- |
| C1 | `docs/plan/03-ux-spec.md`, Executive summary, last line; `specs/004-executive-summary/spec.md`, Edge cases | "No 'Show full details' panels on Executive." / "No 'Show full details' panels anywhere on Executive." | Every Executive section has a **Summary \| Full detail** switch, starting on Summary. Contents per view: 09 § 2 and 10. |
| C2 | `docs/plan/03-ux-spec.md`, Operations › Where time goes | Copilot (navy), handoff (copper), Cristal (teal), other agents (grey) | Copilot planning and final reply (**navy**), Handoff to Cristal and back (**light grey**, chart-grid), Cristal (**teal**), Other (**copper**). Chart title is "Where the time goes". |
| C3 | `docs/plan/05-api-contract.md`, endpoint table; `specs/005-operations/plan.md`, endpoints line | `GET /api/v1/operations/summary` → `IssueCounts` | `GET /api/v1/operations/issues` → `IssueCounts`. There is no `/operations/summary` call. |
| C4 | `docs/plan/02-metric-dictionary.md`, Performance row | lists busiestHourLoad · maxConcurrent · throttled | These belong to the hidden **Early warnings** section and are **not shown**. Performance shows medianWait, p95Wait, copilotTimeShare, cristalTimeShare, handoffTimeShare, handoff. |
| C5 | `docs/plan/02-metric-dictionary.md`, Consumption and cost row | lists tokensPerAnswer · tokensPerCall · largestPrompt | Also Early warnings, **not shown**. Consumption shows copilotModelCalls, copilotToolCalls, copilotCredits, cristalModelCalls, cristalToolCalls, cristalTokens, costPerQuestionOps, wastedSpendOps, endpointPerDay. |
| C6 | `specs/004-executive-summary/spec.md`, FR-008 (open question) | "link to the matching Operations section … keep these links?" | **Answered: kept** (so task T001 of spec 004 is done). They open the matching **Issues list**, not a section: User experience → Slow answers, Answered without errors → Failed questions, Answer quality (when connected) → Scored under 70%, Cost incurred → High costing runs. Adoption has none. |
| C7 | `docs/plan/03-ux-spec.md`, Drill-down | Banner text "Showing failed questions caused by: Timeout · Clear" | Banner reads "From Executive summary › What went wrong: Timeout · 12 questions" (on the explorer without the count), with **← Back to Executive summary** and **Clear**. From an Issues row: "From Operations › <list>: <question>" with **← Back to Operations** (09 § 4). |

## 3. Requirements added (also in spec 008)

- Executive Summary / Full detail switch per section (FR-001–FR-003 of spec 008).
- Exactly the cards, charts, tables, names and definitions in 10 (FR-004–FR-006).
- Colours, tooltips, clickable rows and banners as in 09 (FR-007–FR-010).
- Sizes, formats, wording, states and explorer behaviour as in 11 (FR-011–FR-016).
- Moving between pages as in 13 (FR-018).
- Navigation between pages as in 13 (FR-018).

## 4. Still not decided (unchanged)

Early warnings and Disruptions stay hidden; Download and Share this view stay "TBD"; View by Versions stays off until
release data exists.
