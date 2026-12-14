# 13 · Moving between pages

Every way a person gets from one page to another, and exactly what they find when they arrive. Taken from the built
app. Banner looks and click targets on charts: [09 § 4](09-visual-and-interaction.md).

## 1. What always carries over

- **Global filters** (assistant, period, custom dates, channel, person, type, result) go with every move: page tabs,
  chart clicks, Operations links, View, Back. They live in the URL; values equal to the defaults are left out of it.
- Chart clicks, Operations links and **View** open the destination **at the top of the page**.
- Nothing about a drill-down is in the URL: a copied link or a reload opens the page without the banner or focus.

## 2. Ways to move

| From | Action | Goes to | Opens with |
| --- | --- | --- | --- |
| Any page | Page tab (Executive summary · Operations · Conversation explorer) | That page | Its own last state (see § 5); no new banner |
| Executive › Which tools Copilot used | Select a tool row | Conversation explorer | Banner "From Executive summary › Which tools Copilot used: <tool>"; list narrowed to conversations that used that tool |
| Executive › Most-asked-about data | Select a data-area row | Conversation explorer | Banner "… › Most-asked-about data: <area>"; list narrowed to that data area |
| Executive › What went wrong | Select a cause row | Operations › Issues › **Failed questions** | Banner "From Executive summary › What went wrong: <cause> · N questions"; list narrowed to that cause |
| Executive › How long people wait | Select a band row | Operations › Issues › **Slow answers (over 1 minute)** | Banner "… › How long people wait: <band> · N questions"; list narrowed to waits inside that band (from–to seconds) |
| Executive › Most common issues | Select an issue row | Operations › Issues › **Scored under 70% on a check**; the row "Thumbs-down from users" opens **Thumbs-down from users** instead | Banner "… › Most common issues: <issue> · N questions"; list narrowed to that issue |
| Executive › User experience | "See slow answers in Operations →" | Operations › Issues › Slow answers | Whole list, no banner; clears any earlier drill-down |
| Executive › Answered without errors | "See failed questions in Operations →" | Operations › Issues › Failed questions | Same |
| Executive › Answer quality (when connected) | "See low-scoring answers in Operations →" | Operations › Issues › Scored under 70% on a check | Same |
| Executive › Cost incurred | "See the high costing runs in Operations →" | Operations › Issues › High costing runs | Same |
| Executive › Summary card | Card name (Adoption, Answer quality…) | Same page, scrolls to that section | — |
| Operations › Issues table | **View** on a row | Conversation explorer | Banner "From Operations › <list name>: <question>" (Recurring errors: the error text) with **← Back to Operations**; opens that conversation, that question and its deepest failed step |
| Operations | Section links at the top | Same page, scrolls to that section | — |
| Banner | **← Back to Executive summary** / **← Back to Operations** | The page the person came from | That page's state as they left it; the banner stays on the page they left until cleared |
| Banner | **Clear** | Stays on the page | Focus removed; Operations keeps the same Issues box with its whole list; the explorer shows the full list again |

Not clickable, so no move: time charts, Cost by service, all Operations charts, legends, Executive figure cards.

## 3. Arriving on Operations from Executive

- The Issues box for that drill-down is selected, the banner sits above its table, and the count in the banner is the
  number of questions in the narrowed list.
- Choosing another Issues box clears the drill-down; **Clear** does the same but keeps the box.
- The list still follows the global filters: the same period and filters as on Executive.

## 4. Arriving on the explorer

- **From an Executive chart (tool or data area):** the explorer first clears its own search and filters (User,
  Outcome, Used in, Tool used) and any earlier selection, then opens the **first conversation** in the narrowed list
  and its **first question**.
- **From View on an Issues row:** same reset, then it opens **that conversation**, **that question**, and selects
  the **deepest failed step**, so Step details shows the error straight away. The Conversations column folds itself
  to make room.
- A drill-down set while the explorer was closed is still applied when the person gets there.
- The explorer does this once per drill-down; after that the person's own choices stand.

## 5. What each page remembers when you leave and come back

| Page | Kept while moving around | Lost on reload |
| --- | --- | --- |
| Executive | Summary / Full detail per section, Show by and Chart shows options | all of it |
| Operations | Selected Issues box (default **Recurring errors**), search text per box, drill-down banner until cleared | all of it |
| Explorer | Search, filters, selected conversation / question / step, folded columns, Inputs / Outputs or Attributes tab, banner until cleared | all of it |

Scroll position is not saved per page: Back and page tabs do not return the person to where they were on that page.

## 6. Browser buttons

Each move is a normal page change, so the browser's Back and Forward work and keep the global filters. The drill-down
banner and focus are not part of browser history: they stay as they are in memory.
