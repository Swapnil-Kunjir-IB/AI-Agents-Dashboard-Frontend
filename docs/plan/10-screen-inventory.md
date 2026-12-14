# 10 · Screen inventory: every card, chart and table

Generated from the built app (labels and definitions copied from `src/models/metricCatalog.ts`). A rebuild shows
exactly these cards, charts and tables, with these names and definitions. Colours, tooltips and clicks:
[09-visual-and-interaction.md](09-visual-and-interaction.md). How each figure is calculated:
[02-metric-dictionary.md](02-metric-dictionary.md). When a figure is added, renamed or removed, change this file in
the same pull request.

## Executive summary

### Summary card

Title: “Summary · <period> (<from> – <to>)”. Five At a glance cards, in this order:

| Card | Value | Caption | Target line | Status tags |
| --- | --- | --- | --- | --- |
| Adoption | MAU | monthly active users (MAU) · 30 days to <end date> | — | Growing / Slowing |
| Answer quality | Trust score | trust score | Target: 85% or more (or “Quality checks aren’t connected yet”) | On track / Watch / Needs attention / Not connected yet |
| User experience | Average wait | average wait | Target: under 45 sec average wait | On track / Watch / Needs attention |
| Answered without errors | Answered successfully | got a response | Target: 98% or more | On track / Watch / Needs attention |
| Cost incurred | Cost incurred | in this period | — | none |

Each card also shows its change on the previous period and an ⓘ definition; the card name links to its section.
Then two cards side by side: **Going well** (“Other figures that improved on the previous period”) and **Needs
attention** (“Problems in this period worth looking into, and figures that got worse”; empty text “Nothing needs
attention in this period.”).

### Adoption

*Are people using it, and is use growing?* · switch **Summary | Full detail** (starts on Summary)

| Card | Key | Definition (the ⓘ text) | View |
| --- | --- | --- | --- |
| Daily active users (DAU) | `dau` | Average number of people who used Cristal on a day, across the days in this period. | Summary + Full |
| Monthly active users (MAU) | `mau` | People who used Cristal at least once in the 30 days up to the last day of the selected period, whatever its length. Compared with the 30 days before that. | Summary + Full |
| Stickiness (DAU / MAU) | `stickiness` | Daily active users divided by monthly active users: how much of the monthly user base uses Cristal on a typical day. Higher means it is becoming a daily habit. | Summary + Full |
| New users | `newUsers` | People whose first ever question to Cristal was in this period. | Full only |
| Conversations | `conversations` | Chat sessions people started. One conversation can hold several questions. | Full only |
| Questions asked | `questions` | Every message a person sent to Cristal in the period. | Full only |
| Questions using Cristal | `companyDataShare` | Share of Copilot questions where Copilot called Cristal to look up company data. | Full only |

| Chart | What it shows | View | Interaction |
| --- | --- | --- | --- |
| Use over time | Line (Cristal teal); title follows “Chart shows”: active users (DAU / WAU), conversations or questions; weekend shading when by day; agent-update markers | Summary + Full | Hover |
| Which tools Copilot used | Questions by the tool Copilot called to answer them · clickable rows | Full only | Click → Conversation explorer (tool) |
| Most-asked-about data | Company-data questions by business area · legend “Shows where demand is, and where to invest in data next” · clickable rows | Full only | Click → Conversation explorer (data area) |

Options: Show by (Day / Week); Chart shows (Active users (DAU / WAU) · Conversations · Questions), Full only. No Operations link.

### Answer quality & trust

*Can the answers be trusted?* · switch **Summary | Full detail** (starts on Summary)

| Card | Key | Definition (the ⓘ text) | View |
| --- | --- | --- | --- |
| Trust score | `trustScore` | One overall score for how far answers can be trusted. It combines the three checks below: accuracy counts for 40%, groundedness 40% and completeness 20%. If any single check falls below 75%, the status shows Watch even when the overall score looks fine. More checks, such as security, can be added later. | Summary + Full |
| Accuracy | `accuracy` | Are the numbers and facts in the answer right? Each answer is compared with the company data it came from. Example: the answer says 1,240 orders and the data also says 1,240. | Summary + Full |
| Groundedness | `groundedness` | Does everything in the answer come from the company data, with nothing invented? Example: the answer does not add a reason, trend or figure that is not in the data. | Summary + Full |
| Completeness | `completeness` | Did the answer cover everything that was asked? Example: someone asks for sales by region and by month, and the answer gives both, not just one. | Summary + Full |
| Answers quality-checked | `checkedShare` | Share of answers using company data that went through the automatic checks. | Full only |
| Thumbs-down rate | `thumbsDownRate` | Of the answers people rated, the share given a thumbs-down. | Full only |

| Chart | What it shows | View | Interaction |
| --- | --- | --- | --- |
| Trust score trend | Line, y-axis 60–100%, dashed target line “Target 85%” | Summary + Full | Hover |
| Trust breakdown | Accuracy (teal), Groundedness (copper), Completeness (slate, dashed), target line | Full only | Hover |
| Most common issues | Flagged answers by biggest issue, red bars · clickable rows | Full only | Click → Operations › Scored under 70% (or Thumbs-down from users) |

Strip under the figures: “Regular quality check” with last run, passed / total, regressions, next run. Not connected: amber notice, charts hidden. Link: “See low-scoring answers in Operations →”.

### User experience

*How long do people wait, and do they like what they get?* · switch **Summary | Full detail** (starts on Summary)

| Card | Key | Definition (the ⓘ text) | View |
| --- | --- | --- | --- |
| Average wait time | `avgWait` | Average time between a person asking and the answer appearing. | Summary + Full |
| Answers taking over 1 minute | `slowShare` | Share of answers that took longer than one minute to arrive. | Summary + Full |
| Positive feedback | `positiveFeedback` | Of the answers people rated, the share given a thumbs-up. | Summary + Full |
| Answers with feedback | `feedbackShare` | Share of answers that people rated at all. The lower this is, the less certain the feedback figure. | Full only |

| Chart | What it shows | View | Interaction |
| --- | --- | --- | --- |
| Wait time trend | Average wait line, dashed “1-minute mark” | Summary + Full | Hover |
| How long people wait | Answers by band: Under 15 sec, 15–30 sec, 30–60 sec, 1–1.5 min, Over 1.5 min · clickable rows | Full only | Click → Operations › Slow answers (band) |

Options: Show by (Full only). Link: “See slow answers in Operations →”.

### Answered without errors

*Does every question get a response, without technical failures?* · switch **Summary | Full detail** (starts on Summary)

| Card | Key | Definition (the ⓘ text) | View |
| --- | --- | --- | --- |
| Answered successfully | `answeredShare` | Questions that got an answer without a technical error. Blocked requests for data a person is not allowed to see are not counted, because blocking them is correct. | Summary + Full |
| Failed questions | `failed` | Questions where the person got no answer or an error, out of all questions asked in the period. Requests blocked for missing access rights are left out of both numbers. | Summary + Full |
| Conversations ended after a problem | `endedAfterProblem` | Conversations where the last question failed or took over 1.5 minutes, and the person asked nothing more. A sign that problems may be costing us users. | Summary + Full |
| People affected | `peopleAffected` | Different people who experienced at least one failure. | Full only |
| Access denied | `accessDenied` | Times someone asked for data they are not authorised to see and access was blocked. This is the control working, so it is not counted as a failure, but repeated cases can point to missing access rights or misuse. | Full only |
| Cristal failures | `cristalFailures` | Questions where Copilot called Cristal and Cristal could not return an answer: its data step failed, it was unavailable, or it timed out. | Full only |

| Chart | What it shows | View | Interaction |
| --- | --- | --- | --- |
| Answered vs failed | Stacked bars: Answered (teal-500), Failed (red) | Summary + Full | Hover |
| What went wrong | Failed questions by cause, red bars, cause definition on hover · clickable rows | Full only | Click → Operations › Failed questions (cause) |

Options: Show by. Link: “See failed questions in Operations →”.

### Cost incurred

*What has it cost to run in the selected period?* · switch **Summary | Full detail** (starts on Summary)

| Card | Key | Definition (the ⓘ text) | View |
| --- | --- | --- | --- |
| Cost incurred | `periodSpend` | What Copilot and Cristal cost for the questions asked in the period chosen in the filters. | Summary + Full |
| Cost per question | `costPerQuestion` | Cost incurred in the selected period divided by the number of questions. Shows whether cost grows in line with use. | Summary + Full |
| Cost per active user | `costPerUser` | Cost incurred in the selected period divided by the number of active users. | Summary + Full |
| Cost split: Cristal vs. Copilot | `cristalShare` | Share of the cost incurred that comes from Cristal (Databricks), then from Copilot (Copilot Studio credits). | Full only |
| Wasted spend | `wastedSpend` | Money spent on questions that failed, plus the extra cost of retrying after errors. | Full only |

| Chart | What it shows | View | Interaction |
| --- | --- | --- | --- |
| Cost incurred | Bars per day or week (teal); Copilot and Cristal together | Summary + Full | Hover |
| Cost by service | Ranked bars; hover Cristal for its model / SQL / endpoint split · legend: Work IQ, PowerPoint and Word agents are included in the Copilot line | Full only | Hover |
| Cost per question | Line; “Getting cheaper or dearer as use grows?” | Full only | Hover |

Options: Show by. Link: “See the high costing runs in Operations →”.

## Operations

Section links at the top (in this order): Issues · Performance · Failures and errors · SQL health · Quality checks and review · Consumption and cost · Usage patterns · Source data freshness · Telemetry health · Release history. Each section shows its question, cards, then charts or tables. No Summary / Full switch on Operations.

### Issues

Eight boxes, each with its count and an ⓘ; selecting a box opens its table (search, sort, “Load more”, View → Conversation explorer at that question).

| Box | Definition | Table columns | Order |
| --- | --- | --- | --- |
| Recurring errors | Failed questions grouped by error message. Each different error counts once, however many times it happened, so one broken query hit 20 times counts as 1. | Error · Step · Times · First seen · Last seen · Trend (this week vs last week) · Status (New red, Ongoing amber, Stopped green); View opens the latest one | Most frequent first |
| Failed questions | Questions that got no answer because of an error. Access denied is not counted here; it has its own box. | When · Question · Failed step · Error message | Newest first |
| Slow answers (over 1 minute) | Questions that were answered but took more than 1 minute. | When · Question · Total · Copilot · Cristal · Slowest step | Slowest first |
| Scored under 70% on a check | Answers where accuracy, groundedness or completeness scored below 70% in the automatic checks. | When · Question · Issue · Trust score · Review status | Lowest trust score first |
| Thumbs-down from users | Answers a person rated with a thumbs-down in Teams or Copilot. | When · Person · Question · Trust score · Review status | Newest first |
| High costing runs | The 10% of company-data questions that cost the most, counting both Copilot and Cristal. | Question · Person · AI model calls · Tokens · Cost | Highest cost first |
| Access denied | Questions Cristal refused because the person does not have access to the data they asked about. This is the access rules working, not a fault. | When · Person · Question · Data asked for | Newest first |
| Missing Cristal trace | Copilot handed the question to Cristal, but no matching Cristal trace was found, so the steps inside Cristal cannot be shown. | When · Person · Question · Result | Newest first |

Question text shows “Restricted” for roles that may not see content. A drill-down from Executive opens the matching box with the violet “From Executive summary › …” banner.

### Performance

*Where does the waiting time go, and which steps are slowest?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Median wait | `medianWait` | The middle waiting time in the period. |
| 95th percentile wait | `p95Wait` | Only 5% of answers took longer than this. |
| Time spent in Copilot | `copilotTimeShare` | Share of total waiting time spent in Copilot and its other agents. |
| Time in handoff | `handoffTimeShare` | Share of total waiting time spent passing the question from Copilot to Cristal and the answer back (the call and its return, outside Cristal’s own work). With Copilot and Cristal it adds up to 100%. |
| Time spent in Cristal | `cristalTimeShare` | Share of total waiting time spent inside Cristal. |
| Average handoff time | `handoff` | Time between Copilot calling Cristal and Cristal starting, plus the return trip. |

| Chart / table | What it shows |
| --- | --- |
| Where the time goes | Stacked bars, average seconds per question: Copilot (navy), Handoff (grid grey), Cristal (teal), Other (copper) |
| Typical vs slowest waits | Median (line) and 95th percentile (dashed) |
| Slowest steps | Ranked bars, average time per step |

### Failures and errors

*What is failing, where in the flow, and with which error?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Failure rate | `failureRate` | Failed questions as a share of all questions. Access denied is not counted, because blocking it is correct. |
| Cristal failures | `cristalFailuresOps` | Failures inside Cristal or while reaching it. |
| Copilot failures | `copilotFailures` | Failures on the Copilot side. |
| Access denied | `accessDeniedOps` | Someone asked for data they are not allowed to see and access was blocked. Not counted as a failure, but repeated cases can point to missing access rights or misuse. |
| Fixed on retry | `fixedOnRetry` | A step inside Cristal failed (for example an SQL query with a wrong column), Cristal corrected it and tried again, and the person still got an answer. Not a failure, but each retry adds time and cost. |
| Missing Cristal traces | `missingTraces` | Copilot called Cristal but no matching Cristal trace was found. |

| Chart / table | What it shows |
| --- | --- |
| Failures by cause | Stacked bars per cause (red, navy, copper, slate, grey, violet); including access denied, shown separately |
| Where it broke | Red ranked bars, step that reported the error |

### SQL health

*Is Cristal writing queries that run first time, quickly, and return data?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Right first time | `rightFirstTime` | Queries that ran successfully on the first attempt. |
| Queries that failed | `sqlFailed` | Queries that still failed after Cristal tried to fix them. |
| Fixed on retry | `sqlFixedOnRetry` | Queries that failed, were rewritten by Cristal and then worked. |
| Returned no rows | `noRows` | Queries that ran but returned nothing. Often a wrong filter or date. |
| Slow queries (over 10 s) | `slowQueries` | Queries that took longer than 10 seconds to run. |

| Chart / table | What it shows |
| --- | --- |
| Why queries fail | Red ranked bars, failed queries by error type |

### Quality checks and review

*How did the latest quality checks go, and which answers need a person to review?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Latest quality check | `latestCheck` | Result of the latest automatic run against the fixed set of test questions. |
| Regressions | `gotWorse` | Test questions that passed in the previous run but failed in the latest one. |
| Answers needing review | `needsReview` | Real answers waiting for a person to review them. |
| Reviewed | `reviewed` | Answers a reviewer has already looked at. |
| Reviewer agreement with checks | `reviewerAgreement` | Shows whether the automatic checks can be trusted. Needs reviewed answers to calculate. |

| Chart / table | What it shows |
| --- | --- |
| Nightly test results | Stacked bars per run: Passed (teal-500), Failed or needs review (red) |
| Review progress | Ranked bars, answers flagged for a person to check |

### Consumption and cost

*What does each answer consume, and which parts drive the cost?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Copilot model calls per question | `copilotModelCalls` | How many times Copilot called its own model for one question. |
| Copilot tool calls per question | `copilotToolCalls` | How many tools or agents Copilot called for one question. |
| Copilot Credits used | `copilotCredits` | Copilot Studio credits used in the period, at Microsoft’s billing rates: 2 for each generative answer and 5 for each agent action (every tool or agent Copilot calls, Cristal included). Each credit costs $0.01. |
| Cristal model calls per answer | `cristalModelCalls` | How many times Cristal called its AI model for one answer. |
| Cristal tool calls per answer | `cristalToolCalls` | How many data tools Cristal used for one answer. |
| Cristal tokens per answer | `cristalTokens` | Average AI model tokens Cristal used per answer. |
| Cost per question | `costPerQuestionOps` | Cost incurred divided by questions. |
| Wasted spend | `wastedSpendOps` | Cost of questions that failed (nothing delivered) plus the extra cost of retries after errors or throttling. |
| Cristal endpoint per day | `endpointPerDay` | Daily cost of keeping the Cristal serving endpoint running. |

| Chart / table | What it shows |
| --- | --- |
| Wasted spend | Red ranked bars, money spent with nothing delivered or spent twice; note under it |
| Copilot vs Cristal cost | Stacked bars per day or week: Copilot (navy), Cristal (copper); hover for the split |

### Usage patterns

*When and where do people use it, and which data do they touch?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Busiest hour | `busiestHour` | The hour of the day with the most questions. |
| Busiest weekday | `busiestWeekday` | The weekday with the most questions in the selected dates. |
| Outside 08:00–18:00 | `outsideHours` | Questions asked early in the morning, in the evening or at night. |
| Asked in Teams | `teamsShare` | Share of questions asked in Microsoft Teams. |
| Data tables used | `tablesUsed` | Number of different data tables Cristal queried. |

| Chart / table | What it shows |
| --- | --- |
| Busy times | Heatmap, 24 hours across, rows by weekday or by date; darker = more questions |
| Most-used data | Ranked bars, questions per business area; hover for the table name |

### Source data freshness

*Is Cristal answering from up-to-date data?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Tables Cristal can use | `tablesAvailable` | Tables Cristal has access to. |
| Not refreshed in 24 hours | `staleTables` | Tables whose data was last updated more than 24 hours ago. |
| Stale tables in use | `staleTablesUsed` | Stale tables that answers actually relied on in this period. |
| Answers on stale data | `answersOnStale` | Answers that queried a table not refreshed in the last 24 hours. |

| Chart / table | What it shows |
| --- | --- |
| All tables (table) | Columns: Table · Last refreshed (“N hours ago” / “N days ago”) · Status (Stale red / Fresh green) · Questions using it; stalest first; search; paging |

### Telemetry health

*Can we trust the data behind this dashboard, and is trace storage under control?*

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Last data received | `lastDataReceived` | Time since the latest trace arrived in the unified table. |
| Cristal traces linked | `tracesLinked` | Share of Copilot calls to Cristal that were matched to a Cristal trace. |
| Not linked | `notLinked` | Calls where no Cristal trace could be matched, so the full flow cannot be shown. |
| Answers with feedback | `feedbackJoined` | Share of answers with user feedback joined to them. |
| Answers quality-checked | `qualityJoined` | Share of Cristal answers with quality scores. |
| Trace storage used | `storageUsed` | Size of the trace tables in Unity Catalog today. Not affected by the filters. |
| Storage added per day | `storagePerDay` | How fast trace storage is growing. Grows with usage, so check it before wider rollout. |
| Telemetry cost | `telemetryCost` | Cost of keeping traces: table storage plus App Insights data ingestion. Not part of the Copilot or Cristal cost above. |

| Chart / table | What it shows |
| --- | --- |
| Trace linking | Line, y-axis 80–100%, target line |
| Storage growth | Line, trace tables in GB, running total, not affected by filters |

### Release history

*Every version of each agent, side by side.*

| Chart / table | What it shows |
| --- | --- |
| Versions (table) | Columns: Agent · Version · Live · What changed · Questions · Answered successfully · Average wait · Trust score · Cost per question; “No releases recorded.” when empty |

All Operations charts are hover only (no click).

## Conversation explorer

Search box (“Search a person, email, question, conversation ID or trace ID…”) and filters **User** (All users / a person), **Outcome** (All outcomes / Answered / Failed / Access denied / Slow (over 1 min)), **Used in** (channel), **Tool used** (All tools / a tool). Four columns, each can be folded; a folded column shows a one-line summary.

| Column | Each item shows |
| --- | --- |
| 1 · Conversations | Count line; per conversation: person, meta line (time · channel), number of questions, “N with a problem” in red; “Load 50 more”; empty text “No conversations match. Try another search or filter.” |
| 2 · Questions | Conversation header and meta; per question: number · time, outcome tag (Answered green, Slow amber, Failed red, Access denied violet), question, answer, “<wait> · <tool> · 👍/👎” |
| 3 · End-to-end flow | Question, “Trace <id> · Cristal trace <id> (or “Cristal trace not found”) · <wait>”, split “Copilot <time> · Cristal <time>” (or “Copilot only”); step list with columns Step (indented by depth, Copilot / Cristal tag, failed steps bold red) · Timeline (bar: Copilot teal, Cristal copper, error red, unknown striped grey) · Time |
| 4 · Step details | Step name and meta, error box in red if any; tabs **Inputs / Outputs** (Input, Output; “Restricted for your role”) and **Attributes** (Trace ID, Span ID, model, tokens, cost and the rest) |

## Built but hidden (not part of the rebuild until agreed)

- **Early warnings** section (“Signs of trouble building up before users feel it”), left out until thresholds are agreed. Cards:

| Card | Key | Definition (the ⓘ text) |
| --- | --- | --- |
| Input tokens per answer | `tokensPerAnswer` | All prompts Cristal sent to its model for one answer, added up. One answer can make several model calls, each with its own prompt. |
| Input tokens per model call | `tokensPerCall` | Average size of one prompt sent to the model. |
| Largest single prompt | `largestPrompt` | The biggest single prompt in the period. If it nears the model’s context limit, answers start failing. |
| Busiest hour | `busiestHourLoad` | The most questions started in any single hour. |
| Most at the same time | `maxConcurrent` | The highest number of questions being worked on at the same moment. |
| Throttled and retried | `throttled` | Requests the model endpoint rejected for being over its rate limit, then retried. A rising count means you are near capacity. |

  Charts: **Prompt size** (average input tokens per answer and per model call) and **Peak load** (most questions in any one hour, bars Busiest hour teal-500 and Throttled red).
- **Disruptions** issue box (columns Started · Next success · Lasted (up to) · Cause · Failed questions · People · First error) with cards Disruptions (`disruptions`) and Days with an outage (`outageDays`): left out until defined.
