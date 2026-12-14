# Feature Specification: Operations

**Feature branch**: `{YYYYMMDD}/{name}/005-operations` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: Product brief questions 6–12, metric dictionary § Operations and § Issue lists, UX spec § Operations

## User scenarios and testing

### User story 1: Find and act on problems (P1)
As an operations lead, I see counts of each kind of problem and open the list behind each, so I can act on them.

**Independent test**: open Operations › Issues in sample mode; open each list; View a row.

**Acceptance scenarios**
1. **Given** any period, **When** Issues shows, **Then** eight tiles show counts: Recurring errors, Failed questions,
   Slow answers (over 1 minute), Scored under 70% on a check, Thumbs-down from users, High costing runs, Access
   denied, Missing Cristal trace.
2. **Given** a tile, **When** I select it, **Then** its table opens with its sort order, search box and paging.
3. **Given** a row, **When** I select View, **Then** the explorer opens at that conversation and question.
4. **Given** Issues, **When** I look for Disruptions, **Then** it is not shown.

### User story 2: Arrive from Executive with a focus (P1)
**Acceptance scenarios**
1. **Given** I selected the "Timeout" cause on Executive, **When** Operations opens, **Then** Failed questions is open,
   filtered to Timeout, with a banner "Showing failed questions caused by: Timeout · Clear".
2. **Given** the banner, **When** I select Clear, **Then** the list shows all failed questions.

### User story 3: Understand where time goes and why things fail (P1)
**Acceptance scenarios**
1. **Given** Performance, **When** it shows, **Then** Median wait, 95th percentile wait, Average handoff time and the
   time split (Copilot, handoff, Cristal, other agents) show; the four shares add up to 100% and use four clearly
   different colours.
2. **Given** Failures and errors, **When** it shows, **Then** failure rate, Cristal failures, Copilot failures, access
   denied, fixed on retry and missing traces show.
3. **Given** SQL health, **When** it shows, **Then** right first time, failed, fixed on retry and slow queries show;
   "Returned no rows" shows its not-available reason.

### User story 4: Consumption, usage and data health (P2)
**Acceptance scenarios**
1. **Given** Consumption and cost, **When** it shows, **Then** Copilot Credits used shows with a note "$X at $0.01 a
   credit", plus Copilot and Cristal calls, tokens, cost per question, wasted spend and endpoint per day.
2. **Given** Usage patterns, **When** it shows, **Then** a heatmap by weekday or date, busiest hour, busiest weekday,
   outside 08:00–18:00 and asked in Teams show.
3. **Given** Source data freshness, **When** it shows, **Then** the table lists short table names (full
   `catalog.schema.table` in the tooltip), hours since refresh, stale flag and questions that used it, stalest first.
4. **Given** Telemetry health and Release history, **When** they show, **Then** traces linked (target 98%), not linked,
   last data received and releases with dates show.
5. **Given** Quality checks and review, **When** it shows, **Then** a not-connected notice shows; the regressions figure is labelled "Regressions".

### Edge cases
- A list with no rows: "Nothing in this list for these filters."
- Search with no match: "No matches for '…'".
- A section whose data isn't configured (no data schemas): notice "Not configured".
- Very long error text in Recurring errors: truncated with full text on hover.

## Requirements

### Functional requirements
- **FR-001**: Operations MUST show a section index and sections in the UX spec order; Early warnings is not included.
- **FR-002**: Issues MUST offer the eight lists with the sort orders in the dictionary; search, sort, paging; View opens the explorer.
- **FR-003**: A drill focus from Executive MUST open the matching list filtered, with a clearable banner.
- **FR-004**: Every figure MUST follow the dictionary; not-available figures show their reason.
- **FR-005**: The time split MUST include handoff so the shares add to 100%; colours from chart tokens (navy, copper, teal, grey).
- **FR-006**: Table names MUST be short in lists and charts with the full name in tooltips.
- **FR-007**: Sections MUST load independently (one request per section, `granularity` or `rows` options where needed).

### Non-functional requirements
- **NFR-001**: Lists page server-side (cursor, limit); search debounced 300 ms.
- **NFR-002**: Section index usable by keyboard.

### Key entities
IssueCounts, IssueRow (per box), OpsSections (performance, failures, sql-health, quality-checks, consumption, usage,
data-freshness, telemetry, releases), DrillFocus.

## Success criteria
- **SC-001**: An operations lead finds the failing questions for a given cause in under 30 seconds.
- **SC-002**: Every list's View lands on the right question (e2e for each list).

## Clarifications
- Session 2026-12-10: Early warnings dropped until thresholds are known; Disruptions removed until defined.
- Session 2026-12-10: "Most expensive" renamed "High costing runs"; "Got worse" renamed "Regressions".
- Session 2026-12-10: Handoff share added; time split colours made distinct.
- Open: exclude internal payload/eval tables from Source data freshness? **[NEEDS CLARIFICATION]**
