# Feature Specification: Data layer and sample mode

**Feature branch**: `{YYYYMMDD}/{name}/003-data-layer` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: API contract (`docs/plan/05-api-contract.md`), architecture § Data flow, metric dictionary

## User scenarios and testing

### User story 1: Build and demo without the backend (P1)
As a developer or presenter, I run the dashboard with realistic sample data when no backend is configured.

**Why this priority**: lets all page features (004–006) be built in parallel with the backend.
**Independent test**: leave `VITE_API_BASE_URL` empty; the header shows a "Sample data" badge and data loads.

**Acceptance scenarios**
1. **Given** `VITE_API_BASE_URL` is empty, **When** the app starts, **Then** every request is answered by sample
   data and the header shows "Sample data".
2. **Given** sample mode, **When** I look at any names or addresses, **Then** none belong to the client
   (generic names, example.com addresses).
3. **Given** sample mode, **When** a figure is computed, **Then** it follows the same rule as the metric dictionary
   (unit-tested against hand-worked examples).

### User story 2: Always know how current the data is (P1)
As a reader, the header tells me the data's last date, and warns me when the pipeline is late.

**Acceptance scenarios**
1. **Given** freshness status ok, **When** the page loads, **Then** the header shows "Data up to 30 Nov, 09:00 UTC".
2. **Given** freshness status delayed, **When** the page loads, **Then** a red badge shows "Data is late · last update …".
3. **Given** the page is open, **When** the pipeline publishes new data, **Then** nothing refetches until the page is
   reloaded (refresh switched off).
4. **Given** `REFRESH_ENABLED = true`, **When** 5 minutes pass or Refresh is selected, **Then** freshness is checked and,
   if the data version changed, visible sections refetch and a toast says "New data loaded".

### User story 3: Sections load and fail independently (P2)
As a reader, a slow or failing section doesn't block the rest of the page.

**Acceptance scenarios**
1. **Given** one section's request fails, **When** the page shows, **Then** that section shows "Couldn't load … Try
   again" and the others show their data.
2. **Given** a failed section, **When** I select Try again, **Then** only that section is requested again.

### Edge cases
- Backend unreachable at start: header shows no date; each section shows its error with Try again.
- Two sections requested with the same filters at once: one request each (no duplicates per key).
- Data version changes between two section loads: query keys include the version, so no screen mixes versions.

## Requirements

### Functional requirements
- **FR-001**: `dashboardService` MUST be the only module calling the backend; it switches to sample data when `VITE_API_BASE_URL` is empty.
- **FR-002**: `apiClient` MUST unwrap `{ data, meta }`, raise a typed error from `{ code, message }`, and never log response bodies.
- **FR-003**: Every data query key MUST include the endpoint, the filters and the data version (`queryKeys.ts`).
- **FR-004**: `useFreshness` MUST read `/api/v1/freshness` on page open; polling, focus refetch and the Refresh
  button are controlled by `REFRESH_ENABLED` (currently `false`).
- **FR-005**: Sample data MUST implement every contract endpoint with the contract's shapes.
- **FR-006**: Sample data MUST generate realistic turns over at least 90 days with weekday/hour patterns, failures,
  slow answers, tools and data areas, deterministic for the same seed.
- **FR-007**: One request per section; a section's loading, error and retry are independent.

### Non-functional requirements
- **NFR-001**: No browser storage; TanStack Query cache in memory only.
- **NFR-002**: Sample data for any filter answers in under 200 ms.
- **NFR-003**: Sample rules covered by unit tests against hand-worked examples for every Executive figure.

### Key entities
- **ApiResponse<T>**: data, meta { dataVersion, dataThrough, generatedAt }.
- **Freshness**: dataVersion, dataThrough, lastLoadedAt, status.
- **Turn (sample)**: time, person, channel, conversation, type, result, wait, tool, data area, cost parts.

## Success criteria
- **SC-001**: Features 004–006 build entirely in sample mode.
- **SC-002**: Switching `VITE_API_BASE_URL` changes no layout or label (verified in 007).

## Clarifications
- Session 2026-12-10: Refresh switched off until further notice; reload gives one refresh.
- Session 2026-12-10: Sample data must contain no client names.
