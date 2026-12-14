# Feature Specification: Foundation

**Feature branch**: `{YYYYMMDD}/{name}/001-foundation` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: Product brief (`docs/plan/01-product-brief.md`), UX spec § Page frame and § Visual rules

## User scenarios and testing

### User story 1: Open the dashboard and move between pages (P1)
As any user, I open the dashboard and see the page frame with three pages, so I know where everything lives.

**Why this priority**: every other feature renders inside this frame.
**Independent test**: open the app; switch tabs; the URL and highlighted tab change; no console errors.

**Acceptance scenarios**
1. **Given** the app is opened at `/`, **When** it loads, **Then** it shows the Executive summary page with the
   title "AI Agents Performance Overview" and tabs Executive summary, Operations, Conversation explorer.
2. **Given** any page, **When** I select another tab, **Then** that page shows, its tab is highlighted, and the
   URL path changes (`/executive`, `/operations`, `/explorer`).
3. **Given** an unknown path, **When** it is opened, **Then** the Executive summary page shows.

### User story 2: A consistent look across the app (P1)
As a reader, every page uses the same colours, type and building blocks, so the dashboard reads as one product.

**Independent test**: open the style guide page; every token and component shows in all its states.

**Acceptance scenarios**
1. **Given** the style guide page, **When** it loads, **Then** it shows every colour token, the type scale and each
   common component (section card, KPI grid, stat box, info tip, note banner, filter select, segmented control,
   filter chip, data table, collapsible panel) and each chart block (chart card, time chart, bar list).
2. **Given** any source file outside `src/theme`, **When** `npm run check:colors` runs, **Then** it fails if the file
   contains a hard-coded colour.

### User story 3: Header actions that are honest about what works (P2)
As a reader, I see Download, Share this view and Refresh in the header, clearly marked when not available yet.

**Acceptance scenarios**
1. **Given** the header, **When** it shows, **Then** Download, Share this view and Refresh each carry a TBD badge.
2. **Given** a TBD action, **When** I select it, **Then** a toast says "… isn't available yet" and nothing else happens.

### Edge cases
- Window narrower than 1280 px: header actions and tabs wrap; nothing overlaps.
- Keyboard only: every tab and header action is reachable with Tab and works with Enter.

## Requirements

### Functional requirements
- **FR-001**: The app MUST provide three routes: `/executive` (default), `/operations`, `/explorer`.
- **FR-002**: The page frame MUST show the title, header actions, page tabs, the global filter bar slot and the page.
- **FR-003**: The theme MUST define palette, semantic and chart colour tokens in `src/theme/tokens.css` and a type scale.
- **FR-004**: The project MUST include the common components and chart blocks listed in story 2, each with a doc comment.
- **FR-005**: A colour check script MUST fail the build on hard-coded colours outside `src/theme`.
- **FR-006**: Download, Share this view and Refresh MUST show a TBD badge and a toast when selected.
- **FR-007**: A style guide page MUST show every token and component (development only).
- **FR-008**: Unit test (Vitest) and end-to-end (Playwright) runners MUST be set up with one passing example each.

### Non-functional requirements
- **NFR-001**: TypeScript strict; build passes with no type errors.
- **NFR-002**: First load of the empty frame under 1 s on a developer machine.
- **NFR-003**: Text contrast at least 4.5:1 for every text token on its background.

### Key entities
- **Page**: route, label, component.
- **Theme token**: name, value, purpose (text, surface, status, chart).

## Success criteria
- **SC-001**: A new developer runs `npm install && npm run dev` and sees the frame in under 5 minutes.
- **SC-002**: `npm run build`, `npm run test`, `npm run test:e2e` and `npm run check:colors` all pass in CI.

## Clarifications
- Session 2026-12-10: Download, Share and Refresh are out of scope for the first release → shown with TBD (brief § Out of scope).

## Assumptions
- Inter (Google Fonts) is the type face; system font fallback when offline.
