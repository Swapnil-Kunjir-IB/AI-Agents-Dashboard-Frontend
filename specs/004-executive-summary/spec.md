# Feature Specification: Executive summary

**Feature branch**: `{YYYYMMDD}/{name}/004-executive-summary` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: Product brief questions 1–5, metric dictionary (Executive sections), UX spec § Executive summary

## User scenarios and testing

### User story 1: Five-minute read of the headline figures (P1)
As a business leader, I see five headline figures with their targets and change, and what went well or needs
attention, so I know in five minutes whether the assistants are working.

**Independent test**: open Executive summary in sample mode with Last 15 days; read the Summary card.

**Acceptance scenarios**
1. **Given** Last 15 days ending 30 Nov, **When** the page loads, **Then** the Summary is titled
   "Summary · last 15 days (16 Nov – 30 Nov)".
2. **Given** the Summary, **When** it loads, **Then** it shows five cards in order (Adoption, Answer quality, User
   experience, Answered without errors, Cost incurred), each with value, caption, target (where one exists), change
   on the previous period and status tag; each card name links to its section.
3. **Given** the Adoption card, **When** it shows, **Then** its caption reads "monthly active users (MAU) · 30 days to 30 Nov".
4. **Given** quality checks are not connected, **When** the Answer quality card shows, **Then** it reads "Quality
   checks aren't connected yet" with a "Not connected yet" tag and a dashed amber border.
5. **Given** figures improved or worsened, **When** the Summary shows, **Then** Going well lists up to four improved
   figures and Needs attention lists concrete problems (e.g. "19 of 223 questions failed, most often 'Timeout'")
   plus up to two worsened figures; an empty list says so.

### User story 2: Adoption (P1)
As a leader, I see whether people use it and whether use is growing.

**Acceptance scenarios**
1. **Given** any period, **When** Adoption shows, **Then** tiles show DAU, MAU, Stickiness, New users, Conversations,
   Questions, each with (i) definition and change.
2. **Given** This month, **When** New users is compared, **Then** last month's value is adjusted per day and the
   change line ends "(adjusted to the same number of days)".
3. **Given** the charts, **When** they show, **Then** Use over time, Which tools Copilot used and Most-asked-about data
   render; data areas show short table names with the full name in the tooltip.

### User story 3: Experience and reliability with drill-down (P1)
As a leader, I see waits and failures and open the questions behind them.

**Acceptance scenarios**
1. **Given** User experience, **When** it shows, **Then** tiles show Average wait (target under 45 s), Over 1 minute,
   Positive feedback (reason shown until feedback is connected), and charts Wait time trend and How long people wait.
2. **Given** How long people wait, **When** I select the 1–1.5 min band, **Then** Operations opens at Slow answers
   filtered to that band with a clearable banner.
3. **Given** Answered without errors, **When** it shows, **Then** Failed questions reads "N / M" (blocked access
   excluded from both), with Answered successfully and Conversations ended after a problem.
4. **Given** What went wrong, **When** I select a cause, **Then** Operations opens at Failed questions filtered to that cause.
5. **Given** the Executive page, **When** I look for disruptions or days with an outage, **Then** they are not shown.

### User story 4: Cost incurred (P1)
As a sponsor, I see what it has cost in the selected period, with no forecast.

**Acceptance scenarios**
1. **Given** any period, **When** Cost shows, **Then** tiles show Cost incurred, Cost per question, Cost per active
   user, and "Cost split: Cristal vs. Copilot" as "65% / 35%".
2. **Given** the Cost section, **When** I read any label or chart, **Then** no forecast, projection, estimate or budget appears.
3. **Given** the Cost incurred tile's (i), **When** opened, **Then** it explains Copilot cost = credits × $0.01
   (2 per answer, 5 per agent action) and Cristal cost = model + SQL + endpoint.
4. **Given** Cost per question chart, **When** I select a point, **Then** Operations opens at High costing runs.

### User story 5: Answer quality, ready for when checks connect (P2)
**Acceptance scenarios**
1. **Given** quality checks not connected, **When** the section shows, **Then** a highlighted notice replaces figures and charts.
2. **Given** checks connected (sample flag on), **When** it shows, **Then** Trust score, Accuracy, Groundedness,
   Completeness and charts render; Most common issues opens "Scored under 70% on a check".

### Edge cases
- Previous period has no data: change lines read "Nothing to compare with"; no green/red.
- A figure unchanged at display precision: "Same as previous 30 days", neutral.
- A section request fails: that section shows Try again; the Summary still shows.
- No "Show full details" panels anywhere on Executive.

## Requirements

### Functional requirements
- **FR-001**: The page MUST show the Summary then five sections in the order above, each with title and question.
- **FR-002**: Every figure MUST use the label, definition, unit and direction in the metric dictionary.
- **FR-003**: Change lines MUST use the window's comparison label; totals marked scalable MUST be adjusted by the window's scale.
- **FR-004**: Status tags MUST follow the targets in the dictionary; Cost has no status.
- **FR-005**: Going well / Needs attention MUST be built from `/executive/summary` `changes` and `problems`.
- **FR-006**: Every chart with a drill-down MUST open the matching Operations list or explorer with a focus banner.
- **FR-007**: Unavailable figures MUST show their reason instead of a number.
- **FR-008**: Section frames MUST link to the matching Operations section ("See … in Operations →") **[NEEDS CLARIFICATION: keep these links? The wireframe doesn't show them]**.

### Non-functional requirements
- **NFR-001**: Page renders cached data in under 2 s.
- **NFR-002**: Each section loads independently.

### Key entities
ExecSummary (tiles, changes, problems), GlanceTile, Adoption/Quality/Experience/Reliability/Cost sections, KpiVM.

## Success criteria
- **SC-001**: Product owner answers questions 1–5 of the brief from the page alone.
- **SC-002**: Every (i) tip text equals the dictionary definition (unit test over `metricCatalog`).

## Clarifications
- Session 2026-12-10: Cost incurred only; Copilot cost from credits ($0.01).
- Session 2026-12-10: DAU/MAU/stickiness replace active/regular/returning users.
- Session 2026-12-10: Failed questions shown as N / M; outage days and disruptions removed.
- Session 2026-12-10: Quality highlight ("not connected yet") is code only.
