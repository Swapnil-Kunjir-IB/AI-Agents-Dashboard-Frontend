# 2. Metric dictionary

Every figure on the dashboard, agreed before it is built. The frontend shows the **Label** and uses the
**Definition** as the (i) tip; the backend implements the **Rule**. A figure is not built until its row is agreed.

Columns:
- **Key**: the name used in the API and in the code.
- **Unit**: `count`, `pct` (0 to 1), `seconds`, `usd`, `decimal`, `tokens`.
- **Better**: `up` (green when it rises), `down` (green when it falls), `none` (never coloured, e.g. cost).
- **Adjust**: ✔ = a total, adjusted per day when the two periods differ in length (this month vs. all of last month).
  Rates, averages and distinct people are compared directly.

## Comparison rules (apply to every figure)

| Period picked | Compared with |
| --- | --- |
| Today | The day before |
| Last 7 / 14 / 30 days | The same number of days just before |
| Custom range | The same number of days just before |
| This month | All of last month, totals adjusted per day |

"Today" is the latest day that has data. Day boundaries are UTC.

## Thresholds and targets (from `dashboard.json`, editable without code)

| Name | Value | Used by |
| --- | --- | --- |
| Slow answer | over 60 s | slowShare, Slow answers list |
| Ended after a problem | last question failed or over 90 s | endedAfterProblem |
| Slow query | over 10 s | slowQueries |
| Stale table | not refreshed in 24 h | Source data freshness |
| High costing run | top 10% by cost | High costing runs list |
| Low score on a check | under 70% | Scored under 70% list |
| Trust score target | 85% (Watch below 75% on any check) | trustScore |
| Average wait target | under 45 s (Watch from 60 s) | avgWait |
| Answered target | 98% (Watch below 90%) | answeredShare |

## Executive summary: the five cards

| Card | Figure | Target shown | Status tags |
| --- | --- | --- | --- |
| Adoption | mau | none | Growing / Slowing |
| Answer quality | trustScore | 85% or more | On track / Watch / Needs attention / Not connected yet |
| User experience | avgWait | under 45 s | On track / Watch / Needs attention |
| Answered without errors | answeredShare | 98% or more | On track / Watch / Needs attention |
| Cost incurred | periodSpend | none | none |

**Going well** lists up to four other figures that improved. **Needs attention** lists concrete problems in the
period (failed questions and their top cause, slow answers, blocked access, flagged answers) and up to two figures
that got worse. Figures considered: newUsers, dau, stickiness, questions, conversations, slowShare, failed,
endedAfterProblem, costPerQuestion.

## Adoption

| Key | Label | Unit | Better | Adjust | Definition | Rule |
| --- | --- | --- | --- | --- | --- | --- |
| dau | Daily active users (DAU) | decimal | up | | Average number of people who used it on a day, across the days in the period | distinct people per day, averaged over all days (days without use count as 0) |
| mau | Monthly active users (MAU) | count | up | | People who used it at least once in the 30 days up to the last day of the period, whatever its length | distinct people in [end − 29 days, end]; compared with the 30 days before |
| stickiness | Stickiness (DAU / MAU) | pct | up | | How much of the monthly user base uses it on a typical day | dau ÷ mau |
| newUsers | New users | count | up | ✔ | People whose first ever question was in the period | first question date per person within the period |
| conversations | Conversations | count | up | ✔ | Chat sessions people started | distinct conversation ids |
| questions | Questions asked | count | up | ✔ | Every message a person sent | turns in the period |
| companyDataShare | Questions using Cristal | pct | none | | Share of Copilot questions where Copilot called Cristal | questions using Databricks ÷ questions |

Charts: Use over time (people and questions per day or week), Which tools Copilot used, Most-asked-about data (by
business area; table names shortened, full name in the tooltip).

## Answer quality and trust (shape agreed; not connected until quality checks exist)

| Key | Label | Unit | Better | Definition |
| --- | --- | --- | --- | --- |
| trustScore | Trust score | pct | up | 40% accuracy + 40% groundedness + 20% completeness |
| accuracy | Accuracy | pct | up | Numbers and facts in the answer match the data |
| groundedness | Groundedness | pct | up | Nothing in the answer is invented |
| completeness | Completeness | pct | up | Everything asked was answered |
| checkedShare | Answers quality-checked | pct | up | Share of company-data answers that went through the checks |
| thumbsDownRate | Thumbs-down rate | pct | down | Of rated answers, share given a thumbs-down |

Charts: Trust score trend, Trust breakdown, Most common issues. Until connected the section shows a highlighted
"Quality checks aren't connected yet" notice instead of figures.

## User experience

| Key | Label | Unit | Better | Adjust | Definition | Rule |
| --- | --- | --- | --- | --- | --- | --- |
| avgWait | Average wait time | seconds | down | | Time between asking and the answer appearing | mean of question duration |
| slowShare | Answers taking over 1 minute | pct | down | | Share of answers over the slow threshold | duration > 60 s ÷ answers |
| positiveFeedback | Positive feedback | pct | up | | Of rated answers, share given a thumbs-up | not available until feedback is connected |
| feedbackShare | Answers with feedback | pct | up | | Share of answers people rated | not available until feedback is connected |

Charts: Wait time trend, How long people wait (bands: under 15 s, 15–30 s, 30–60 s, 1–1.5 min, over 1.5 min; each
band opens the Slow answers list).

## Answered without errors

| Key | Label | Unit | Better | Adjust | Definition | Rule |
| --- | --- | --- | --- | --- | --- | --- |
| answeredShare | Answered successfully | pct | up | | Questions answered without a technical error | Copilot success and, if Cristal was called, its trace not in ERROR; blocked access excluded |
| failed | Failed questions | count | down | ✔ | Shown as **N / M**: failed out of questions counted | blocked access excluded from both |
| endedAfterProblem | Conversations ended after a problem | count | down | ✔ | Last question failed or took over 90 s and nothing more was asked | per conversation |

Failure cause (first match wins): blocked access → timeout → service down (5xx) → Cristal called but no trace →
Cristal error → Copilot error. Charts: Answered vs failed, What went wrong (each cause opens the Failed list).

## Cost incurred

No forecast, projection, budget or estimate anywhere.

| Key | Label | Unit | Better | Adjust | Definition | Rule |
| --- | --- | --- | --- | --- | --- | --- |
| periodSpend | Cost incurred | usd | none | ✔ | Cost of the questions asked in the selected period | Copilot + Cristal |
| costPerQuestion | Cost per question | usd | down | | Cost incurred ÷ questions | |
| costPerUser | Cost per active user | usd | down | | Cost incurred ÷ active users | |
| cristalShare | Cost split: Cristal vs. Copilot | pct | none | | Shown as "65% / 35%" | Cristal cost ÷ total |

- **Copilot** = Copilot Credits × $0.01. Each question = 1 generative answer (2 credits) + 1 agent action (5 credits)
  per tool or agent Copilot called, Cristal included (Copilot Studio billing rates). Licensed Microsoft 365 Copilot
  users are not charged per credit: price set to 0 if that applies (**Open**).
- **Cristal** = model cost from the MLflow trace (else tokens × rate) + SQL per question + serving endpoint per day.

Charts: Cost incurred (per day or week), Cost by service, Cost per question.

## Operations (figures by section)

| Section | Figures (key: label) |
| --- | --- |
| Performance | medianWait: Median wait · p95Wait: 95th percentile wait · copilotTimeShare, handoffTimeShare, cristalTimeShare: Time in Copilot / handoff / Cristal (add up to 100%) · handoff: Average handoff time · busiestHourLoad · maxConcurrent · throttled |
| Failures and errors | failureRate · cristalFailuresOps · copilotFailures · accessDeniedOps · fixedOnRetry · missingTraces |
| SQL health | rightFirstTime · sqlFailed · sqlFixedOnRetry · noRows (not available yet) · slowQueries |
| Quality checks and review | latestCheck · gotWorse: **Regressions** · needsReview · reviewed · reviewerAgreement (not connected yet) |
| Consumption and cost | copilotModelCalls · copilotToolCalls · copilotCredits: Copilot Credits used ($ at $0.01 a credit) · cristalModelCalls · cristalToolCalls · cristalTokens · tokensPerAnswer · tokensPerCall · largestPrompt · costPerQuestionOps · wastedSpendOps · endpointPerDay |
| Usage patterns | busiestHour · busiestWeekday · outsideHours (outside 08:00–18:00) · teamsShare |
| Source data freshness | tablesUsed · tablesAvailable · staleTables · staleTablesUsed · answersOnStale |
| Telemetry health | lastDataReceived · tracesLinked (target 98%) · notLinked · feedbackJoined · qualityJoined · storageUsed · storagePerDay · telemetryCost |
| Release history | Releases with live dates, from `releases.json` |

Time split: Cristal = its trace duration; handoff = the Copilot call to Cristal minus that; other agents = Copilot's
other tool calls; Copilot = the rest.

## Issue lists (Operations › Issues)

| List | Order |
| --- | --- |
| Recurring errors | Same error grouped, most frequent first |
| Failed questions | Newest first |
| Slow answers (over 1 minute) | Slowest first |
| Scored under 70% on a check | Lowest trust score first |
| Thumbs-down from users | Newest first |
| High costing runs | Highest cost first |
| Access denied | Newest first |
| Missing Cristal trace | Newest first |

Dropped by **Decision**: Early warnings (until thresholds are known), Disruptions and Days with an outage (until
defined).
