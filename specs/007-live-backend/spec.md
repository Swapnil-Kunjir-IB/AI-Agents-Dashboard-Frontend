# Feature Specification: Live backend connection

**Feature branch**: `{YYYYMMDD}/{name}/007-live-backend` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: API contract, constitution III, backend plan (`AI-Agents-Dashboard-Backend/docs/PLAN.md`)

## User scenarios and testing

### User story 1: See real data with the same dashboard (P1)
As a reader, I see live figures from the warehouse in exactly the layout I saw in sample mode.

**Independent test**: set `VITE_API_BASE_URL=http://localhost:8000`, start the backend, open every page.

**Acceptance scenarios**
1. **Given** the backend URL is set, **When** the app starts, **Then** all data comes from the backend and the
   "Sample data" badge is gone.
2. **Given** live mode, **When** I open each page and section, **Then** labels, layout and states match sample mode.
3. **Given** the backend returns an error for a section, **When** it shows, **Then** that section shows Try again; the
   message from `{ code, message }` is shown only in development.

### User story 2: A backend change can't silently break the UI (P1)
As a developer, if the backend renames, removes or adds a value to a field, the frontend build tells me.

**Acceptance scenarios**
1. **Given** the backend's `contract/openapi.json`, **When** I run `npm run gen:api`, **Then** types are regenerated
   into `src/models/generated/api.ts`.
2. **Given** a field removed or renamed in the contract, **When** `npm run typecheck` runs, **Then** it fails where the field is used.
3. **Given** a new enum value (e.g. a new status), **When** types are regenerated, **Then** any `Record` over that
   enum fails until the UI handles the value.

### User story 3: Repeat views are fast and never stale (P2)
**Acceptance scenarios**
1. **Given** I revisit a view with the same filters and data version, **When** it loads, **Then** the browser gets
   `304 Not Modified` and shows the data without downloading it again.
2. **Given** the pipeline published new data, **When** I reload the page, **Then** every section shows the new data
   version; no section shows the old one.

### Edge cases
- Backend restarted after a config change: ETags change (build id), so no old answers are reused.
- Backend reachable but warehouse down: freshness fails; header shows no date; sections show errors.
- CORS misconfigured: the app shows a clear error in development pointing to the backend's allowed origins.

## Requirements

### Functional requirements
- **FR-001**: `npm run gen:api` MUST generate types from the backend contract file; generated files are committed.
- **FR-002**: Hand-written models in `src/models/` MUST be defined from the generated types (aliases or picks).
- **FR-003**: CI MUST fail if regenerating types produces a diff.
- **FR-004**: Live and sample modes MUST share every view, view-model and label; only `dashboardService` differs.
- **FR-005**: Development error messages MUST never include response bodies containing question text.

### Non-functional requirements
- **NFR-001**: Cached page under 2 s; first view after a pipeline run under 5 s.

## Success criteria
- **SC-001**: A field rename in the backend is caught by the frontend type check in the same day's CI.
- **SC-002**: Side-by-side screenshots of sample and live mode show the same layout for every section.

## Clarifications
- Session 2026-12-10: Contract file lives in the backend repo; frontend copies it via `gen:api` (path configurable). **[NEEDS CLARIFICATION: copy from a sibling folder, a git submodule, or the running backend's `/openapi.json`?]**
