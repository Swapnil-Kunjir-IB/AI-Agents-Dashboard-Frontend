---
name: add-or-change-a-metric
description: Add, rename or change how a dashboard figure is worked out, end to end (backend rule, schema, test, README, frontend model and label, sample data, v1 wireframe).
---

# Add or change a metric

A figure exists in five places. Change them together, in this order, so the backend, the frontend and the wireframe
never disagree.

## 1. Rule (backend)

- Formula in `src/dashboard_api/domain/rules.py`. A number that a person might want to tune (threshold, target, price)
  goes in `config/dashboard.json` and is read through `domain/config.py`, never hard-coded.
- Section assembly in the matching service: `services/executive.py`, `services/ops_sections.py` or
  `services/ops_issues.py`. Use `metric(key, unit, better, *both(cur, prev, fn))`.
  - `better`: `"up"`, `"down"` or `"none"` (no colour, e.g. cost).
  - `scalable=True` for totals (counts, cost) so they are adjusted when the two windows differ in length.
    Rates, averages and distinct-people figures like MAU are not scalable.
  - `text=` when the figure reads better as words (`"19 / 223"`); `note=` for a one-line explanation.

## 2. Schema

If the shape changes, update `src/dashboard_api/schemas/*.py` (CamelModel, docstring on every field).

## 3. Test

Add or update a test in `tests/test_executive.py` or `tests/test_operations.py` against the fake warehouse.
Then run the `backend-quality-gate` skill.

## 4. README

Update "How figures are worked out" in the backend README in plain words.

## 5. Frontend (AI-Agents-Dashboard-Frontend)

- Type in `src/models/*.ts` if the shape changed.
- Label and help text in `src/models/metricCatalog.ts` (the `info` text is what the (i) tip shows).
- Same formula in the sample data `src/services/mock/*` so sample mode matches the backend.
- View-model in `src/viewmodels/...` only if the figure needs new wording or placement.
- Type check: `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json`.

## 6. Wireframe

Make the same change in the v1 design canvas ("AI Operations Console – Wireframes", `project/Main.dc.html`):
the `M()` method for the figure, `KIND` / `GOOD` / `SCALE` in `trend()`, and the label where it is shown.
Skip only when the change is explicitly "code only".

## Checklist

- [ ] Rule in `rules.py`, tunables in `dashboard.json`
- [ ] `better` and `scalable` set correctly
- [ ] Test added; quality gate green
- [ ] README updated
- [ ] Frontend model, catalog label, sample data; type check clean
- [ ] Wireframe updated (or marked code only)
