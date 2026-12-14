# Feature Specification: Conversation explorer

**Feature branch**: `{YYYYMMDD}/{name}/006-conversation-explorer` · **Status**: Draft · **Jira**: _[KEY]_
**Input**: Product brief question 13, UX spec § Conversation explorer

## User scenarios and testing

### User story 1: Find a conversation (P1)
As a support engineer, I find a conversation by person, text or ID and filter by outcome, place and tool.

**Independent test**: open Conversation explorer in sample mode; search a person; filter Outcome = Failed.

**Acceptance scenarios**
1. **Given** the explorer, **When** it opens, **Then** column 1 lists conversations newest first (person, time,
   channel, number of questions), "N conversations · showing the newest 40", with more on scroll or Load more.
2. **Given** the search box, **When** I type a person, email, question text, conversation or trace ID, **Then** the
   list narrows to matches.
3. **Given** filters User, Outcome, Used in, Tool used, **When** I set any, **Then** the list narrows and global filters still apply.

### User story 2: Follow one question end to end (P1)
As a Cristal developer, I see every step of a question, where time went and what failed.

**Acceptance scenarios**
1. **Given** a selected conversation, **When** column 2 shows, **Then** its questions show in order with result and wait.
2. **Given** a selected question, **When** column 3 shows, **Then** the end-to-end flow lists Copilot steps, the
   handoff and Cristal steps with start offsets and durations; failed steps are marked.
3. **Given** a selected step, **When** column 4 shows, **Then** its inputs and outputs load on demand (not before).
4. **Given** a question where Cristal was called but no trace matched, **When** the flow shows, **Then** it says
   "No Cristal trace found" and shows the Copilot side only.

### User story 3: Arrive from a list (P1)
**Acceptance scenarios**
1. **Given** I selected View on an Operations list row, **When** the explorer opens, **Then** that conversation and
   question are selected and scrolled into view, and the flow is open.

### Edge cases
- Columns collapse to a thin bar with a vertical label; any column can be reopened.
- Very long inputs/outputs: shown in a scrollable, monospaced box with copy.
- Conversation outside the current period opened by a deep link: it still opens, with a note that it is outside the filters.

## Requirements

### Functional requirements
- **FR-001**: Four collapsible columns: Conversations, Questions, End-to-end flow, Step details.
- **FR-002**: Conversations list MUST page server-side and support search and the four filters.
- **FR-003**: Step inputs and outputs MUST be requested only when a step is selected.
- **FR-004**: Deep links MUST select conversation and question from the drill store or URL.
- **FR-005**: Selections live in `explorerStore` (in memory), not in browser storage.

### Non-functional requirements
- **NFR-001**: Opening a question's flow under 1 s once cached.
- **NFR-002**: Question and answer text treated as sensitive: never logged; hidden by role once sign-in exists (out of scope now).

### Key entities
ConversationSummary, Turn (question), FlowStep (source copilot | handoff | cristal, name, start, duration, status), StepDetail (inputs, outputs).

## Success criteria
- **SC-001**: From a failed question in Issues, the failing step is visible in two clicks.

## Clarifications
- Session 2026-12-10: Content restriction by role deferred until sign-in exists.
