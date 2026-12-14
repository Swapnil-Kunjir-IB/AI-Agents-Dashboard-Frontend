# 11 · Layout, formats, wording and behaviour

The rest of what makes the rebuild look and behave exactly like the built app: page frame, filter bar, number and
date formats, the comparison line, sizes, every fixed message, and how the explorer opens and folds. Taken from the
code on `changes-for-demo-v1`. Cards and charts: [10](10-screen-inventory.md). Colours, tooltips, clicks:
[09](09-visual-and-interaction.md).

> Where the HTML wireframes in `docs/` differ from these documents, these documents (taken from the built code) win.
> `docs/AI_Agents_Performance_Overview_v2.html` is a different, later design (list/detail layout) and is **not** what
> these documents describe.

## 1. Sizes and type

| Item | Value |
| --- | --- |
| Page content | centred, max width 1360 px; side padding 16 px (32 px from 640 px wide) |
| Gap between sections | 16 px; section card padding 20 px; corner radius 8 px |
| Figure cards | grid `repeat(auto-fit, minmax(200px, 1fr))`, gap 12 px, min height 110 px |
| Charts | grid `repeat(auto-fit, minmax(min(100%, 420px), 1fr))`, gap 12 px; time charts 220 px high; bar lists 38 px per row (min 120 px), bars max 22 px thick |
| Issues boxes | grid `minmax(170px, 1fr)`, min height 96 px, 2 px border (selected: teal ring colour, teal-50 background) |
| Explorer columns | min height 520 px on wide screens; relative widths 0.9 · 1.1 · 1.5 · 1.2; a folded column is a narrow strip with title and summary written vertically |
| Breakpoints | wraps by the grids above; below 1024 px the explorer columns stack and folded strips become horizontal |

| Text style | Size / line height / weight | Used for |
| --- | --- | --- |
| page-title | 24 / 32 / 700 | "AI Agents Performance Overview" |
| section-title | 18 / 25.6 / 600 | Section names |
| card-title | 14 / 20 / 600 | Chart titles, Going well / Needs attention, explorer column titles |
| kpi | 26 / 32 / 700 | Figure values, Issues counts |
| body | 14 / 22.4 | Default text, page tabs |
| small | 13 / 20 | Card labels, section questions, lists |
| caption | 12 / 17.6 | Comparison lines, subtitles, legends, badges, table headers |

Font Inter (then system-ui, -apple-system, Segoe UI, sans-serif), antialiased.

## 2. Page frame

- **Header** (white, bottom border): title **AI Agents Performance Overview**; amber **Sample data** badge when
  running on sample data. Right side:
  - "Data up to 30 Nov, 14:10 UTC" (muted); when late, a red badge "Data is late · last update <date, time> UTC".
  - **Refresh**, **Download**, **Share this view** (outline buttons). Until built each carries a **TBD** badge and
    selecting it shows a toast: "Refresh isn’t available yet" / "Download isn’t available yet" / "Share this view
    isn’t available yet". When refresh is switched on: spinning icon while checking, then toast "New data loaded",
    "Already up to date · data up to …" or "Couldn’t check for new data. Try again in a moment."
- **Page tabs:** Executive summary · Operations · Conversation explorer. Active tab: navy text, semi-bold, 3 px navy
  underline. Switching keeps the filters.
- **Error screen** if a page fails to draw: card "Something went wrong on this page", "The rest of the dashboard still
  works. Try again, or go back to the Executive summary.", buttons **Try again** and **Go to Executive summary**, and a
  folded "Details for the developers".

## 3. Global filter bar

One row (white, bottom border), wraps on narrow screens:

1. **Assistant** (256 px): Cristal; EWI shown as "EWI · coming later"; choosing it shows the toast "EWI has its own
   measures and will be added later" and keeps Cristal.
2. **Period** (256 px): Today · Last 7 days · Last 14 days · **Last 30 days** (default) · This month · Custom range….
3. **More filters ▾** button, showing the number of active extra filters, e.g. "More filters (2) ▾"; when open it reads
   "Fewer filters ▴".
4. **Reset**: back to defaults and closes More filters.
5. Right-aligned: one removable chip (label + ×) per active extra filter ("Microsoft Teams", "Person: …",
   "Needed company data", "Answered"), then "1,234 questions · 210 conversations" ("Loading…" while loading).

- **Custom range** opens a dashed panel under the row: From and To date pickers (limited to the first and last day
  with data; default the last 7 days) and "7 days selected · compared with the 7 days before".
- **This month** shows a violet note under the row: "Showing 1 Dec – 11 Dec (11 days), compared with all of November
  (1 Nov – 30 Nov, 30 days). Counts are adjusted to the same number of days; percentages, averages and costs per
  question compare directly."
- **More filters** panel (dashed top border), four fields in a grid: **Find a person** (type-ahead, placeholder "Type
  a name or email…", suggestions list under it), **Used in** (All places · Microsoft Teams · Microsoft 365 Copilot
  (web)), **Type of question** (All questions · Needed company data · General (charts, documents…)), **Result** (All
  results · Answered · Failed).
- Filters apply at once and live in the URL (`assistant, period, from, to, channel, person, type, result`); unknown
  values fall back to defaults. The comparison period is always the same number of days just before, except This
  month (all of the previous month).
- The View by Dates | Versions switch exists but is hidden until release data exists.

## 4. Formats

| What | Format | Example |
| --- | --- | --- |
| Count | rounded, thousands separator | 1,234 |
| Percentage | whole number | 87% |
| Wait | under a minute: seconds; else minutes and seconds | 42 sec · 1 min 5 sec |
| Step / segment seconds | one decimal | 12.3 s |
| Step duration (explorer) | ms under 1 s, else two decimals | 840 ms · 2.15 s |
| Money | 3 decimals under $0.10, else 2 | $0.037 · $1.24 |
| Step cost (explorer) | 4 decimals | $0.0123 |
| Tokens | thousands separator | 12,480 |
| Decimal figure | one decimal | 2.4 |
| Date | day and short month | 24 Nov |
| Day in a chart tooltip | weekday, day, month | Mon 24 Nov |
| Week | "w/c" Monday, "(part)" when cut by the period | w/c 24 Nov (part) |
| Date and time | UTC | 26 Nov, 14:10 |
| Missing value | em dash | — |

All times are UTC.

## 5. The comparison line under every figure

| Case | Text | Colour |
| --- | --- | --- |
| Rose / fell | "▲ Up from 108 · previous 30 days" / "▼ Down from 108 · previous 30 days" | green if better, red if worse, muted if no direction (cost) |
| This month | "… · all of November" and, for totals, " (adjusted to the same number of days)" | as above |
| Same after rounding | "Same as previous 30 days" | muted |
| No previous value | "Nothing to compare with" | muted |
| No comparison | "No comparison selected" | muted |
| Can't be computed | the figure shows "—" and the reason replaces the line | muted |
| Fixed note instead of a comparison (some Operations figures) | the note, e.g. "Most questions start then" | muted |

Period wording: "previous day" for Today, "previous N days", "all of <Month>". Summary title: "Summary · last 30 days
(12 Nov – 11 Dec)"; for a custom range just "Summary · 1 Dec – 7 Dec".

## 6. Going well / Needs attention

- **Going well:** up to 4 figures that moved in the better direction, as their comparison sentence.
- **Needs attention:** first the problems, each only if non-zero: "19 of 223 questions failed, most often “Timeout”",
  "12 answers took over 1 minute", "3 requests were blocked for missing access rights", "5 answers flagged by the
  quality checks or a thumbs-down"; then up to 2 figures that got worse.
- Empty: Going well "No clear improvements on the previous period."; Needs attention "Nothing needs attention in this
  period."

## 7. Loading, empty and error states

| Where | Loading | Empty | Error |
| --- | --- | --- | --- |
| Filter bar | three grey blocks | — | — |
| Figure cards | grey 110 px blocks (3) | — | section shows red line "Couldn’t load …" + **Try again** |
| Charts | hidden until loaded | "Nothing in this period" (lists); "No failures in this period", "No failed queries in this period" | as section |
| Quality section, not connected | — | amber notice "Quality checks aren’t connected yet" + text naming the assistant; charts hidden | — |
| Issues table | 4 grey rows | "Nothing in this list for the selected period." / with search "Nothing matches “…”." | red line + **Try again** |
| Source data freshness table | 4 grey rows | "No tables." / "No tables match “…”." | as section |
| Release history | — | "No releases recorded." | as section |
| Explorer conversations | 4 grey blocks | "No conversations match. Try another search or filter." | "Couldn’t load conversations." |
| Explorer question / steps | 4 grey blocks | — | "Couldn’t load this conversation." / "Couldn’t load the steps for this question." |

Each section loads on its own; one failing section never blanks the page.

## 8. Tables

Header row grey, caption-size headers; rows separated by a light line, slightly shaded on hover; a **View** button at
the right of each row where it opens something. Search box above (magnifier icon, max 384 px wide). Under the table:
"Showing 50 of 63" and **Load 50 more** ("Loading…" while loading). Question text the role may not see shows
*Restricted* in italics.

## 9. Conversation explorer behaviour

- Search (here and in Issues tables) waits 300 ms after typing. Changing any explorer filter clears the selection and unfolds every column.
- Column titles "1 · Conversations", "2 · Questions", "3 · End-to-end flow", "4 · Step details", each with a one-line
  summary: "145 found", the person's name, "<wait> · <N> steps", the step name.
- A column with nothing to show yet is folded and greyed with a hint: "Select a conversation", "Select a question",
  "Select a step". Selecting a step folds Conversations to make room; the person can fold or unfold any column with
  the chevron.
- Questions are numbered "Question 1, 2…" with the time only.
- **Arriving from a drill-down or an Issues row:** the explorer clears its own filters, opens the first matching
  conversation, the question it pointed at (or the first), and the deepest failed step, so the error is visible
  straight away.
- Step details › Attributes, in order: Span name · Source ("Cristal (Databricks MLflow trace)" or "Copilot (App
  Insights)") · Type · Status · Started ("+1.20 s from start of turn") · Duration · Model · Input tokens · Output
  tokens · Cost · Trace ID · Span ID. Empty values "—"; no output on a failed step: "No output (see error above)";
  content the role may not see: "Restricted for your role".
- Explorer state (filters, selection, folds) is kept while moving between pages, not in the URL.

## 10. What is kept where

| State | Kept in | Survives reload |
| --- | --- | --- |
| Global filters | URL | yes |
| Summary / Full detail, chart options (Show by, Chart shows) | memory | no |
| Selected Issues box, drill focus | memory | no |
| Explorer filters, selection, folds | memory | no |
| More filters open | memory | no |
