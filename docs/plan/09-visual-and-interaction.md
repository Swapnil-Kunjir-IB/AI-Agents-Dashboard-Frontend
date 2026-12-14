# 09 · Colours, views and chart interactions

How the dashboard looks and behaves, taken from the built app. A rebuild uses these exact values and rules so it
looks and works the same. Colours live only in `src/theme/tokens.css` (read by charts through
`src/theme/chartColors.ts`); `npm run check:colors` fails on any colour written anywhere else.

## 1. Colours

### Palette (raw values)

| Token | Value | Token | Value |
| --- | --- | --- | --- |
| ink-900 | `#192b3d` | copper-500 | `#a56c44` |
| ink-700 | `#33475a` | copper-300 | `#c48a5c` |
| ink-500 | `#526677` | copper-800 | `#7a4a26` |
| ink-300 | `#8a99a6` | copper-50 | `#f6ede6` |
| navy-700 | `#173e50` | slate-500 | `#59758e` |
| teal-600 | `#287b83` | red-500 | `#b45d45` |
| teal-500 | `#43878b` | red-800 | `#932f20` |
| teal-50 | `#e6f0f2` | red-50 | `#fbeeea` |
| link | `#087579` | green-800 | `#05605c` |
| link-hover | `#05585b` | green-50 | `#e7f3f1` |
| amber-800 | `#7a5a12` | violet-500 | `#6d5a96` |
| amber-50 | `#fbf3e2` | violet-800 | `#3f3360` |
| grey-50 | `#f6f8fa` | violet-50 | `#f1eef7` |
| grey-100 | `#f4f6f8` | grey-300 | `#d7dfe5` |
| grey-200 | `#e1e7eb` | grey-400 | `#bcc9d2` |
| white | `#ffffff` | shadow | `rgba(16, 24, 32, 0.14)` |

Font: Inter, then system-ui, -apple-system, Segoe UI, sans-serif. Corner radius 0.5rem.

### What each colour is for (semantic tokens; components use only these)

| Use | Token → palette |
| --- | --- |
| Page background | `background` → grey-100 |
| Cards, popovers | `card`, `popover` → white |
| Text | `text-strong` ink-900 · `text-body` ink-700 · `text-muted` ink-500 · `text-disabled` ink-300 |
| Primary (buttons, tooltip box) | `primary` → navy-700, text white |
| Links | `link` → link, hover → link-hover |
| Selected / hover row, accent | `accent` → teal-50, text navy-700 |
| Focus ring | `ring` → teal-600 |
| Borders | `border` grey-300 · `border-subtle` grey-200 · `input` grey-400 |
| Good (better than before, On track) | `good` green-800 on `good-bg` green-50 |
| Bad (worse, Needs attention, errors) | `bad` red-800 on `bad-bg` red-50 |
| Watch / not connected | `warn` amber-800 on `warn-bg` amber-50 |
| Notes (agent updates, "From …" drill banner) | `note` violet-800 on `note-bg` violet-50, accent violet-500 |
| Menus and tooltips shadow | `0 6px 20px` shadow |
| Explorer: Copilot steps | label navy-700 on teal-50; bar teal-500 |
| Explorer: Cristal steps | label copper-800 on copper-50; bar copper-300 |
| Explorer: error step / unknown step | red-500 / grey-400 |

### Chart colours

| Token | Palette | Used for |
| --- | --- | --- |
| `chart-1` | teal-600 | **Cristal**, and the single series on every Executive chart |
| `chart-2` | navy-700 | **Copilot** |
| `chart-3` | copper-500 | Third series (Groundedness, Cristal in Consumption cost split, handoff) |
| `chart-4` | slate-500 | Fourth series, "other" |
| `chart-5` | teal-500 | Answered, Passed, Busiest hour |
| `chart-bad` | red-500 | Failed, Throttled, every failure / issue / wasted-spend list |
| `chart-grid` | grey-200 | Grid lines (dashed 3 3, horizontal only); also the "Handoff" time segment |
| `chart-axis` | ink-500 | Axis labels (12 px), hover cursor line |
| `chart-weekend` | grey-50 | Weekend shading on daily charts; bar hover background |
| `chart-marker` | violet-500 | Agent update marker lines (dotted 2 3) |
| `chart-target` | ink-300 | Target lines (dashed 6 4) |

Fixed assignments that must not change between charts:
- Default series order: chart-1, chart-2, chart-3, chart-4, chart-5.
- Time split (Performance): Copilot navy · Handoff grid grey · Cristal teal · Other copper.
- Failures by cause: first cause red, then navy, copper, slate, grid grey, violet.
- Heatmap: Cristal teal mixed from 15% (lowest) to 100% (busiest); empty cells weekend grey; white text on cells over half the maximum.

### Status tags (Summary cards)

| Status | Label | Colour |
| --- | --- | --- |
| on_track | On track | good |
| growing | Growing | good |
| watch | Watch | warn |
| slowing | Slowing | warn |
| attention | Needs attention | bad |
| unavailable | Not connected yet | warn, card has a dashed amber border and amber background |
| none (Cost) | no tag | — |

Comparison lines: `good` when the change is in the better direction, `bad` when worse, muted when the figure has no
direction (cost). Always with ▲ / ▼, never colour alone. Going well card: green border and background; Needs
attention card: red border and background.

## 2. Executive: Summary and Full detail

Every Executive section has a **Summary | Full detail** switch in its header. Each section switches on its own;
all start on **Summary**. The choice is kept while the person moves around the app and resets to Summary on reload
(not in the URL). Global filters apply the same in both views.

| Section | Summary shows | Full detail adds |
| --- | --- | --- |
| Adoption | DAU, MAU, Stickiness; Use over time; "Show by" (day/week) | New users, Conversations, Questions, Questions using Cristal; "Chart shows" (Active users / Conversations / Questions); Which tools Copilot used; Most-asked-about data |
| Answer quality & trust | Trust score, Accuracy, Groundedness, Completeness; Trust score trend | Answers quality-checked, Thumbs-down rate; Trust breakdown; Most common issues |
| User experience | Average wait, Answers taking over 1 minute, Positive feedback; Wait time trend | Answers with feedback; "Show by"; How long people wait |
| Answered without errors | Answered successfully, Failed questions (N / M), Conversations ended after a problem; Answered vs failed | People affected, Access denied, Cristal failures; What went wrong |
| Cost incurred | Cost incurred, Cost per question, Cost per active user; Cost incurred chart | Cost split: Cristal vs. Copilot, Wasted spend; Cost by service; Cost per question chart |

Each section (except Adoption, and Quality while not connected) ends with a link to its Operations list:
"See slow answers / failed questions / low-scoring answers / the high costing runs in Operations →". It opens that
Issues list with no extra filter.

## 3. Charts: hover and tooltips

- **Every chart frame** has a title, a one-line subtitle, legend keys under the chart (line, dashed line, box or
  dotted marker swatch) and, where useful, one line saying how to read it or what selecting does.
- **Tooltip box:** navy background, white text, rounded, menu shadow. First line bold: the bucket or row name.
  Then one line per value.
- **Time charts:** a dashed vertical cursor follows the mouse; the line's point grows on hover. Title is the day
  ("Mon 24 Nov") or the week ("w/c 24 Nov", "(part)" if the week is cut by the period).
- **Ranked bar lists that are not clickable:** a grey band highlights the hovered row; tooltip shows the value and,
  where given, a detail line (full table name, Cristal cost split).
- **Never a fake zero:** an empty bucket says why ("no questions", "only 2 questions, too few to average",
  "No checked answers", "No Cristal calls", "Too few questions").
- **Agent updates:** dotted violet line with its version label on top, an "Agent update" legend key and a note
  under the chart: "**version** · date: note".
- **Targets:** dashed grey line labelled at the right ("Target 85%", "1-minute mark").
- **Weekends** shaded on daily charts.
- **Heatmap cells:** tooltip and screen-reader text, e.g. "Tue 14:00 · 12 questions".
- **Figure definitions:** the ⓘ next to a figure opens its definition on **click** (not hover) so it works on touch
  and keyboard.

Tooltip text per chart:

| Chart | Tooltip lines |
| --- | --- |
| Use over time | `<series>: <count>` |
| Trust score trend | Trust score, Accuracy, Groundedness, Completeness (%) |
| Trust breakdown | Accuracy, Groundedness, Completeness (%) |
| Wait time trend | `<wait> average` |
| Answered vs failed | `N answered, M failed` |
| Cost incurred | `$X incurred` |
| Cost per question | `$X per question` |
| Cost by service | value; Cristal row adds its model / SQL / endpoint split |
| Performance time split | Copilot, Handoff, Cristal, Other (seconds) |
| Performance waits | Median, 95th percentile |
| Failures by cause | one line per cause with a count |
| Quality checks nightly runs | `N passed, M failed or need review` |
| Consumption cost split | Copilot $, Cristal $ |
| Telemetry linking | `N% linked` |
| Storage growth | `N.NN GB` |
| Prompt size, Peak load (Early warnings, hidden) | Per answer / Per model call tokens; `N in the busiest hour, M throttled` |

## 4. Charts: what can be clicked

Clickable ranked lists turn each row (label, bar and value together) into one button: label shown as a link,
underline and teal-50 background on hover, focus ring on keyboard focus, browser tooltip "Select to see these
questions", screen-reader text "<label>: <value>. Open these questions".

| Executive chart | Selecting a row opens |
| --- | --- |
| Which tools Copilot used | Conversation explorer, filtered to that tool |
| Most-asked-about data | Conversation explorer, filtered to that data area |
| Most common issues | Operations › Scored under 70%, filtered to that issue |
| How long people wait | Operations › Slow answers, filtered to that wait band |
| What went wrong | Operations › Failed questions, filtered to that cause |

The destination shows a violet banner with **← Back to …** and **Clear**:
- on Operations: "From Executive summary › What went wrong: Timeout · 12 questions";
- on the explorer: "From Executive summary › Which tools Copilot used: Work IQ".

**View** on an Issues row opens the explorer at that question with "From Operations › <list name>: <question>" and
**← Back to Operations**. Clearing, or choosing another Issues box, keeps the person on the page without the filter.

Not clickable: time charts, Cost by service, and all Operations charts (hover only). Operations Issues tables have a
**View** button per row that opens the question in the Conversation explorer. Legends are labels only; selecting a
legend key does nothing.

## 5. Keyboard and touch

- Every clickable row, tab, switch and ⓘ is a real button: reachable with Tab, works with Enter or Space, shows the
  teal focus ring.
- Information needed to act is never hover-only: clickable rows carry their value on screen, and definitions open
  on click.
- Contrast at least 4.5:1 for every text token on its background.
