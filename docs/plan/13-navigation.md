# 13 · Moving between pages

Every way to get from one page or place to another, what the target page opens with, and what is kept or reset on
the way. Taken from the built app. Banner colours and click styling: [09](09-visual-and-interaction.md) § 4.

## 1. Pages and addresses

| Address | Page |
| --- | --- |
| `/` | Goes straight to `/executive`, keeping any filters in the link |
| `/executive` | Executive summary (default) |
| `/operations` | Operations |
| `/explorer` | Conversation explorer |
| `/style-guide` | Style guide (development only, not in the tabs) |

The global filters ride along in the address on every move (`?period=7&channel=Teams…`; defaults are left out to
keep links short). Nothing else is in the address.

## 2. Every way to move

| # | From | Action | Goes to | Opens with | Banner |
| --- | --- | --- | --- | --- | --- |
| N1 | Any page | Page tab | That page | Same global filters; the page as the person last left it (see § 3) | none |
| N2 | Executive › Summary card | Card name (Adoption, Answer quality…) | The same page, scrolled to that section | — | none |
| N3 | Executive › Which tools Copilot used | Row | Conversation explorer | Explorer filters cleared; conversation list narrowed to that tool; first conversation and its first question open (and that question's deepest failed step, if it has one) | "From Executive summary › Which tools Copilot used: <tool>" · ← Back to Executive summary · Clear |
| N4 | Executive › Most-asked-about data | Row | Conversation explorer | As N3, narrowed to that data area | "From Executive summary › Most-asked-about data: <area>" · Back · Clear |
| N5 | Executive › What went wrong | Row | Operations | Issues box **Failed questions** selected, list narrowed to that cause; list title "Failed questions · <cause>" | "From Executive summary › What went wrong: <cause> · N questions" · Back · Clear |
| N6 | Executive › How long people wait | Row | Operations | Box **Slow answers** selected, narrowed to that wait band; title "Answers that took 15–30 sec" (band wording, lower case "under" / "over") | "From Executive summary › How long people wait: <band> · N questions" · Back · Clear |
| N7 | Executive › Most common issues | Row | Operations | Box **Scored under 70% on a check** narrowed to that issue; the row "Thumbs-down from users" opens box **Thumbs-down from users** instead | "From Executive summary › Most common issues: <issue> · N questions" · Back · Clear |
| N8 | Executive section footer | "See slow answers / failed questions / low-scoring answers / the high costing runs in Operations →" | Operations | That Issues box selected, **no** narrowing; any earlier drill-down filter is dropped | none |
| N9 | Operations › section links at the top | Section name | The same page, scrolled to that section | — | none |
| N10 | Operations › Issues | Another box | Same page | That box's list, its own search text kept; any drill-down narrowing is dropped | removed |
| N11 | Operations › Issues table | **View** on a row | Conversation explorer | Explorer filters cleared; that conversation and question open; the deepest failed step selected and its details shown (Conversations column folds to make room). Recurring errors open their latest occurrence | "From Operations › <list name>: <question or error>" · ← Back to Operations · Clear |
| N12 | Banner | **← Back to …** | The page named | Global filters kept; that page as it was left (Full detail choices, selected box, search) | stays until cleared |
| N13 | Banner | **Clear** | Stays | Operations: the full list of the same box. Explorer: the full conversation list with nothing selected | removed |
| N14 | Error screen | Go to Executive summary | `/executive` | — | — |

Every move to another page (N3–N8, N11) opens that page at the top. Operations' Issues is the first section, so the
narrowed list is in view straight away.

## 3. What is kept when moving around

| Kept while the app stays open (lost on reload) | Reset |
| --- | --- |
| Executive: Summary / Full detail per section; Show by and Chart shows options | — |
| Operations: selected Issues box; search text per box; Day / Week (shared by all Operations charts); Busy times rows by weekday or date | Drill-down narrowing: by Clear, choosing another box, or a "See … in Operations" link |
| Explorer: its own filters, selected conversation, question and step, folded columns, details tab | Everything, when a new drill-down or View arrives (N3, N4, N11); selection when any explorer filter changes |
| Drill-down banners: stay on their page across tab switches until cleared or replaced | A reload starts with no banner and no narrowing |

So: after N5, a person can switch to the Executive tab and back to Operations and still see the narrowed list and its
banner. A new drill-down replaces the old one.

## 4. Browser Back and Forward

The browser's Back and Forward move between pages and filter changes (they are in the address). Screen state from
§ 3 is not part of history: going Back to Operations shows it as it is now, not as it was at that point.

## 5. Copying a link

A copied link opens the same page with the same global filters. It does not carry the Full detail choices, the
selected Issues box, a drill-down or an explorer selection. ("Share this view" is still TBD.)
