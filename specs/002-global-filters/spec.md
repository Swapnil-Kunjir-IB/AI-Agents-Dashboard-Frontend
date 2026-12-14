# Feature Specification: Global filters and comparison

**Feature branch**: `{YYYYMMDD}/{name}/002-global-filters` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: UX spec § Global filters, metric dictionary § Comparison rules

## User scenarios and testing

### User story 1: Pick a period and see what it is compared with (P1)
As a reader, I pick a period and always know which days the figures cover and what they are compared with.

**Why this priority**: every figure depends on the selected and previous period.
**Independent test**: with sample data's last day = 30 Nov 2026, select each period and check the ranges shown.

**Acceptance scenarios**
1. **Given** the last day with data is 30 Nov, **When** I select Last 30 days, **Then** the period is 1–30 Nov and
   the comparison is 2–31 Oct, labelled "previous 30 days".
2. **Given** the last day is 30 Nov, **When** I select Last 7 days, **Then** the period is 24–30 Nov compared with 17–23 Nov.
3. **Given** the last day is 30 Nov, **When** I select Today, **Then** the period is 30 Nov compared with 29 Nov ("previous day").
4. **Given** the last day is 2 Dec, **When** I select This month, **Then** the period is 1–2 Dec compared with all of
   November (1–30 Nov), labelled "all of November", and a note under the filter bar says counts are adjusted to the
   same number of days.
5. **Given** I select Custom range 10–19 Nov, **When** it applies, **Then** the comparison is 31 Oct – 9 Nov.

### User story 2: Narrow down by channel, person, question type and result (P1)
As an operations lead, I narrow every figure to one channel, person, type of question or result.

**Acceptance scenarios**
1. **Given** no filters, **When** I open More filters and choose Microsoft Teams, **Then** a removable "Microsoft
   Teams" chip shows and the filter is in the URL.
2. **Given** active filter chips, **When** I remove a chip, **Then** that filter resets to its default.
3. **Given** several filters, **When** I select Reset, **Then** all filters return to defaults.

### User story 3: Share or revisit a view (P2)
As a reader, I copy the URL and anyone opening it sees the same filters; back and forward work.

**Acceptance scenarios**
1. **Given** filters set, **When** I copy the URL into a new tab, **Then** the same filters are selected.
2. **Given** I changed the period twice, **When** I press Back, **Then** the previous period is selected.
3. **Given** a URL with an unknown value (`?period=99`), **When** it opens, **Then** that filter uses its default.
4. **Given** I switch page tabs, **When** the new page shows, **Then** the filters are kept.

### Edge cases
- This month on the 1st: period is 1 day, compared with all of last month (scale 1/30 or 1/31).
- Custom range entered backwards (to before from): the two dates are swapped.
- Custom range outside the data range: clipped to first/last day with data.
- Previous period before the first day with data: figures show "Nothing to compare with".
- February and 31-day months: "all of last month" uses the real month length.

## Requirements

### Functional requirements
- **FR-001**: Filters MUST be Assistant, Period, Channel, Person, Question type, Result, with options and defaults
  from the UX spec (default period Last 30 days, assistant Cristal).
- **FR-002**: Filters MUST live in URL search params, validated on read; invalid values fall back to defaults.
- **FR-003**: `resolveWindow()` MUST return current range, previous range, number of days in each, adjustment factor
  (current days ÷ previous days), comparison label, period text and range text.
- **FR-004**: Previous range MUST be the same number of days just before, except This month: all of last month.
- **FR-005**: "Today" MUST be the latest day with data (from filter options), not the calendar date.
- **FR-006**: When the two ranges differ in length, the filter bar MUST show a note naming both ranges and saying counts are adjusted.
- **FR-007**: Active non-default filters MUST show as removable chips; Reset MUST restore all defaults.
- **FR-008**: The filter bar MUST show "N questions · M conversations" for the current filters.
- **FR-009**: The version view MUST be off (`VERSION_VIEW_ENABLED = false`) and not shown.

### Non-functional requirements
- **NFR-001**: `resolveWindow()` and `parseFilters()` are pure functions, fully unit-tested (100% branches).
- **NFR-002**: Changing a filter updates the URL within one frame; no full page reload.

### Key entities
- **Filters**: assistant, period, from, to, channel, person, type, result.
- **ResolvedWindow**: cur, prev, days, prevDays, scale, cmpLabel, periodText, rangeText, cmpNote.

## Success criteria
- **SC-001**: All five period scenarios above pass as unit tests and one end-to-end test.
- **SC-002**: A copied URL reproduces the view in 100% of manual checks across the three pages.

## Clarifications
- Session 2026-12-10: This month compares with all of last month, counts adjusted per day (requested in review).
- Session 2026-12-10: Day boundaries are UTC until the business time zone is agreed.
- Session 2026-12-10: Version view off until release dates exist.
