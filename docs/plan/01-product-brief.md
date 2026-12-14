# 1. Product brief

## Problem

Copilot answers questions in Microsoft Teams and Microsoft 365 Copilot (web). For questions about company data it
hands off to Cristal, a Databricks Text-to-SQL agent. Every question leaves telemetry (Copilot turns and spans,
Cristal MLflow traces) in Unity Catalog, but nobody can see from it whether the assistants are adopted, trusted,
fast, reliable and worth what they cost.

## Goal

One dashboard that turns that telemetry into answers, for leadership and for the people who run the assistants,
with every headline figure traceable to the conversations behind it.

## Users

| User | Needs | Page |
| --- | --- | --- |
| Executive sponsor, leadership | A five-minute read: is it working, is it improving, what does it cost | Executive summary |
| Operations and support | What went wrong, where, for whom, and why; lists to act on | Operations |
| Support engineer, Cristal developer | One conversation end to end, step by step | Conversation explorer |

## Questions the dashboard must answer

**Executive**
1. Are people using it, and is use growing? (Adoption)
2. Can the answers be trusted? (Answer quality and trust)
3. How long do people wait, and do they like what they get? (User experience)
4. Does every question get a response without technical failures? (Answered without errors)
5. What has it cost to run in the selected period? (Cost incurred)

**Operations**
6. Which questions failed, were slow, scored low, cost the most or were blocked, and which errors keep recurring?
7. Where does the waiting time go: Copilot, the handoff, Cristal, other agents?
8. Is Cristal's SQL right first time? Which queries fail, retry, return nothing or run slowly?
9. How much model and Copilot Credit consumption does each question use?
10. When and where do people ask (hour, weekday, Teams vs web)?
11. Are the source tables Cristal answers from fresh?
12. Is the telemetry itself complete (traces linked, feedback and quality joined)?

**Explorer**
13. What exactly happened in this conversation, question by question and step by step?

## In scope

- Three pages over one set of global filters: assistant, period, channel, person, question type, result.
- Comparison with the previous period on every figure that has one.
- Drill-down from every Executive chart to the matching Operations list or explorer view.
- Sample data mode so the UI can be built and demoed without the backend.

## Out of scope (first release)

- Forecasts, projections and budgets: cost is shown as cost incurred only.
- Sign-in and role-based hiding of question and answer text (planned for production).
- Download and Share this view (shown with a TBD flag).
- Automatic refresh (switched off; the data version is read when the page opens).
- Version comparison view (until release dates exist).
- Editing anything: the dashboard is read-only.

## Success criteria

- [ ] Each of the 13 questions above is answered on screen without asking an engineer.
- [ ] Every figure has a plain-English (i) tip that matches the metric dictionary.
- [ ] Every Executive chart opens the list or conversation behind it.
- [ ] A page with any filter combination loads in under 2 seconds once data is cached.
- [ ] Sample mode and live mode show the same layout and labels.

## Constraints

- No client name in sample data (use example.com addresses and generic names).
- Nothing stored in the browser (no localStorage, sessionStorage or IndexedDB).
- No secrets in the frontend; the backend holds all credentials.
- Day boundaries in UTC until the business time zone is agreed.
