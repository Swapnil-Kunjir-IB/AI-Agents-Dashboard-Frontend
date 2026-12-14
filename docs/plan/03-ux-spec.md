# 3. UX specification

The design source is the v1 wireframe ("AI Operations Console – Wireframes", design canvas, `project/Main.dc.html`).
This file lists what the wireframe must show and how it behaves; the wireframe shows how it looks. Both change
together.

## Page frame (every page)

| Area | Content |
| --- | --- |
| Header | Title "AI Agents Performance Overview"; "Data up to …" (or a red "Data is late" badge); Refresh, Download, Share this view (each TBD until built) |
| Page tabs | Executive summary · Operations · Conversation explorer |
| Global filter bar | Assistant · Period · More filters (Channel, Person, Question type, Result) · Reset; active filters as removable chips; "N questions · M conversations" |
| Comparison note | Shown when the two periods differ in length: "Showing 1 Dec – 2 Dec (2 days), compared with all of November…" |

## Global filters

| Filter | Options | Default |
| --- | --- | --- |
| Assistant | Cristal, Copilot agent | Cristal |
| Period | Today, Last 7 days, Last 14 days, Last 30 days, This month, Custom range… | Last 30 days |
| Channel | All places, Microsoft Teams, Microsoft 365 Copilot (web) | All places |
| Person | Search by name | none |
| Question type | All questions, Needed company data, General (charts, documents…) | All questions |
| Result | All results, Answered, Failed | All results |

Filters live in the URL, so a link opens the same view and back/forward works. Every figure, chart and list follows
them. MAU always covers the 30 days to the period's end, and its card says so.

## Executive summary

1. **Summary** card, titled with the period: "Summary · last 15 days (16 Nov – 30 Nov)".
   - *At a glance*: five cards (Adoption, Answer quality, User experience, Answered without errors, Cost incurred),
     each with value, caption, target, change on the previous period and status tag. The card name links to its section.
   - *Going well* and *Needs attention*, side by side (content: see the metric dictionary).
2. Five sections, in this order, each with a title, the question it answers, KPI tiles and charts:

| Section | Question | KPI tiles | Charts (each opens…) |
| --- | --- | --- | --- |
| Adoption | Are people using it, and is use growing? | DAU, MAU, Stickiness, New users, Conversations, Questions | Use over time; Which tools Copilot used; Most-asked-about data |
| Answer quality & trust | Can the answers be trusted? | Trust score, Accuracy, Groundedness, Completeness | Trust score trend; Trust breakdown; Most common issues (→ Scored under 70% list) |
| User experience | How long do people wait, and do they like what they get? | Average wait, Over 1 minute, Positive feedback | Wait time trend; How long people wait (each band → Slow answers) |
| Answered without errors | Does every question get a response, without technical failures? | Answered successfully, Failed questions (N / M), Ended after a problem | Answered vs failed; What went wrong (each cause → Failed questions) |
| Cost incurred | What has it cost to run in the selected period? | Cost incurred, Cost per question, Cost per active user, Cost split | Cost incurred; Cost by service; Cost per question (→ High costing runs) |

No "Show full details" panels on Executive.

## Operations

Sections in a left-hand index, in this order: Issues · Performance · Failures and errors · SQL health · Quality checks
and review · Consumption and cost · Usage patterns · Source data freshness · Telemetry health · Release history.

- **Issues**: one tile per list with its count (see the metric dictionary); selecting a tile opens its table with
  search, sorting, paging and a View button that opens the conversation at that question.
- **Performance › Where time goes**: stacked bar with Copilot (navy), handoff (copper), Cristal (teal), other agents
  (grey); the four shares add up to 100%.
- **Source data freshness**: table of tables Cristal can query, short name with the full name in a tooltip, hours
  since refresh, stale flag, questions that used it.
- Sections whose data isn't connected show a notice instead of zeros.

## Conversation explorer

Four columns, left to right, each collapsible:
1. **Conversations**: person, time, channel, number of questions; search; filters User, Outcome, Used in, Tool used.
2. **Questions** in the selected conversation, with result and wait.
3. **End-to-end flow** of the selected question: Copilot steps, the handoff, Cristal steps, with durations.
4. **Step details**: inputs and outputs of the selected step (loaded on demand).

## Drill-down

Selecting a bar or band on Executive opens Operations at the matching list (or the explorer) with a banner naming
the focus ("Showing failed questions caused by: Timeout · Clear"). Clearing the banner returns to the full list.

## States every section handles

| State | Shows |
| --- | --- |
| Loading | Skeletons the size of the content |
| Error | "Couldn't load …" with Try again |
| Empty | A sentence saying there is nothing for these filters |
| Not available yet | The reason in place of the number (e.g. "Needs quality checks") |
| Not connected | Highlighted notice on the section |
| Not built yet | Control with a TBD badge; selecting it says it isn't available yet |
| Switched off | Hidden or TBD, behind a switch in code |

## Visual and accessibility rules

- Colours only from theme tokens; chart colours: teal (Cristal), navy (Copilot), copper (handoff, third series),
  red only for bad; green/red trends also differ by arrow (▲ ▼), never colour alone.
- Every figure has an (i) tip with its definition; every chart has a one-line subtitle saying what it shows.
- Real buttons and links; keyboard reachable; text contrast at least 4.5:1.
- Works from 1280 px wide; filter bar and tiles wrap on narrower screens.
