# Feature Specification: UI fidelity (addendum)

**Feature branch**: `{YYYYMMDD}/{name}/008-ui-fidelity` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: `docs/plan/12-addendum-and-corrections.md`, `09-visual-and-interaction.md`, `10-screen-inventory.md`,
`11-layout-text-and-behaviour.md`, `13-navigation.md`

## Why
Specs 001–007 left out parts of the built app: the Executive Summary / Full detail switch, the exact cards and charts
on Operations and the explorer, colour values, tooltip text, sizes, formats and fixed messages, and some explorer
behaviour. Some sent text was also wrong (addendum § 2). This feature closes those gaps on top of 001–006. Where it
disagrees with an earlier spec, this one wins.

## User scenarios and testing

### User story 1: Summary or full detail per Executive section (P1)
As a leader, I read each section briefly and open the full detail only where I need it.

**Independent test**: open Executive summary in sample mode; switch Adoption to Full detail.

**Acceptance scenarios**
1. **Given** the page loads, **When** any section shows, **Then** it is on Summary with its Summary cards and chart
   (10, Executive tables, "Summary + Full" rows).
2. **Given** Adoption on Summary, **When** I choose Full detail, **Then** New users, Conversations, Questions asked,
   Questions using Cristal, the "Chart shows" option, Which tools Copilot used and Most-asked-about data appear, and the
   other sections stay on Summary.
3. **Given** a section on Full detail, **When** I go to Operations and come back, **Then** it is still on Full detail;
   **When** I reload, **Then** every section is on Summary.
4. **Given** the global filters change, **When** a section is on either view, **Then** both views show the new figures.

### User story 2: Every card, chart and table exactly as built (P1)
As a reviewer, I compare the rebuild with the built app and find the same cards, charts, tables, names and
definitions.

**Acceptance scenarios**
1. **Given** any page, **When** it loads, **Then** its cards, charts and tables, their names, order and ⓘ text match 10.
2. **Given** Operations, **When** it loads, **Then** the section index and sections match 10; Performance and
   Consumption do not show the Early warnings figures (addendum C4, C5).
3. **Given** an Issues box, **When** I select it, **Then** its table has the columns and order in 10.
4. **Given** the explorer, **When** I open a step, **Then** the attribute list matches 11 § 9.

### User story 3: Same colours, tooltips and clicks (P1)
As a user, the charts look the same, tell me the same thing on hover and take me to the same place on click.

**Acceptance scenarios**
1. **Given** the theme, **When** the style guide page opens, **Then** every palette and semantic value equals 09 § 1.
2. **Given** a daily time chart, **When** I hover a day with no questions, **Then** the tooltip says why ("no
   questions", "only 2 questions, too few to average"…) and never shows 0.
3. **Given** What went wrong, **When** I select "Timeout", **Then** Operations opens on Failed questions filtered to
   Timeout with "From Executive summary › What went wrong: Timeout · N questions", **← Back to Executive summary** and
   **Clear**.
4. **Given** an Issues row, **When** I select View, **Then** the explorer opens at that question and its deepest failed
   step with "From Operations › <list>: <question>" and **← Back to Operations**.
5. **Given** Where the time goes, **When** it draws, **Then** Copilot is navy, Handoff light grey, Cristal teal, Other
   copper (addendum C2).

### User story 4: Same layout, formats and messages (P2)
As a user, numbers, dates, comparison lines and messages read exactly as in the built app.

**Acceptance scenarios**
1. **Given** a wait of 65 seconds, **When** it shows, **Then** it reads "1 min 5 sec"; $0.037 and $1.24 show as such.
2. **Given** This month, **When** a total is compared, **Then** the line ends "· all of November (adjusted to the same
   number of days)" and the violet note shows under the filter bar.
3. **Given** a section fails to load, **When** it shows, **Then** it reads "Couldn’t load …" with Try again and the
   rest of the page works.
4. **Given** the header, **When** I select Download, **Then** the toast reads "Download isn’t available yet".

### User story 5: Moving between pages keeps my place (P1)
As a user, I can go from a chart to the list behind it, on to one question, and back, without losing my filters or
my place.

**Acceptance scenarios**
1. **Given** Executive on Full detail with Last 7 days, **When** I select "Timeout" in What went wrong, **Then**
   Operations opens at the top on Failed questions · Timeout with the banner, still on Last 7 days.
2. **Given** that banner, **When** I switch to the Executive tab and back to Operations, **Then** the narrowed list and
   banner are still there; **When** I choose another Issues box, **Then** the banner goes.
3. **Given** a row in Failed questions, **When** I select View, **Then** the explorer opens that question at its
   deepest failed step with "From Operations › …"; **When** I select ← Back to Operations, **Then** Operations shows
   the same box and search.
4. **Given** "See slow answers in Operations →", **When** I select it, **Then** Slow answers opens with no narrowing
   and no banner.
5. **Given** any drill-down, **When** I reload, **Then** the page opens without banner or narrowing, with the same
   global filters.

### User story 5: Moving from Executive to Operations and the explorer (P1)
As a leader, I select something on Executive and land on exactly the questions behind it, and can get back.

**Acceptance scenarios**
1. **Given** Last 7 days and Microsoft Teams, **When** I select a cause in What went wrong, **Then** Operations opens at
   the top on Failed questions narrowed to that cause, still for Last 7 days and Teams.
2. **Given** Most common issues, **When** I select "Thumbs-down from users", **Then** the Thumbs-down from users list
   opens, not Scored under 70%.
3. **Given** a tool row in Which tools Copilot used, **When** I select it, **Then** the explorer clears its own filters
   and opens the first matching conversation and its first question.
4. **Given** a banner, **When** I select Back, **Then** I return to the page I came from with its sections as I left
   them; **When** I select Clear, **Then** I stay and see the whole list.
5. **Given** "See failed questions in Operations →", **When** I select it, **Then** Failed questions opens with no banner.

### Edge cases
- Quality not connected: Summary and Full detail both show the amber notice and no charts; no Operations link.
- Explorer filter changed while a step is open: selection clears and every column unfolds.
- A drill-down set while the explorer was closed: on arrival the explorer clears its own filters first.

## Requirements

### Functional requirements
- **FR-001**: Each Executive section MUST have a Summary | Full detail switch in its header, starting on Summary.
- **FR-002**: Each section MUST keep its own choice in memory for the session (not the URL); reload returns to Summary.
- **FR-003**: Figures, options and charts per view MUST match 09 § 2 and the View column in 10.
- **FR-004**: Every page MUST show exactly the cards, charts and tables in 10, with those names, order and ⓘ definitions.
- **FR-005**: Issues boxes MUST have the definitions, columns and sort order in 10.
- **FR-006**: Early warnings and Disruptions MUST stay hidden, including their figures in Performance and Consumption.
- **FR-007**: Theme tokens MUST hold the values in 09 § 1; chart colour assignments MUST follow 09 § 1.
- **FR-008**: Tooltips MUST use the shared box and the per-chart text in 09 § 3; empty buckets MUST say why.
- **FR-009**: Clickable rows, destinations and banners MUST follow 09 § 4; all other charts are hover only.
- **FR-010**: Each Executive section except Adoption MUST end with its "See … in Operations →" link to the Issues list
  in addendum C6.
- **FR-011**: Sizes, grids and the type scale MUST follow 11 § 1.
- **FR-012**: Header, page tabs and error screen MUST follow 11 § 2.
- **FR-013**: The filter bar MUST follow 11 § 3 (fields, options, chips, count line, custom range, This month note).
- **FR-014**: Formats and the comparison line MUST follow 11 § 4 and § 5; Going well / Needs attention 11 § 6.
- **FR-015**: Loading, empty and error states and table paging MUST use the text in 11 § 7 and § 8.
- **FR-016**: The explorer MUST behave as in 11 § 9 (debounce, folding, hints, drill-down landing, attributes).
- **FR-017**: The API call for Issues counts MUST be `GET /api/v1/operations/issues` (addendum C3).
- **FR-018**: Moving between pages MUST follow 13: filters carried, destination list or question, banners, Back and Clear, what each page remembers.
- **FR-018**: Moving between pages MUST follow `docs/plan/13-navigation.md`: N1–N14, what each target opens with, what is kept or reset (§ 3), browser Back (§ 4) and copied links (§ 5).

### Non-functional requirements
- **NFR-001**: Every text token on its background has contrast of at least 4.5:1.
- **NFR-002**: Every clickable item is reachable by keyboard and works with Enter or Space.

## Success criteria
- **SC-001**: Side-by-side review of each page and state with the built app finds no difference in cards, charts,
  names, colours or messages.
- **SC-002**: A unit test checks every label and definition in `metricCatalog.ts` against 10.
- **SC-003**: E2E tests for the switch, the five drill-downs and View from Issues pass.

## Clarifications
- Session 2026-12-11: Earlier documents are not changed; corrections live in `docs/plan/12-addendum-and-corrections.md`.
