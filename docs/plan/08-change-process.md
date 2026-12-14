# 8. Change process

Every change, however small, moves through the documents before the code, so the dictionary, the contract, the
wireframe and both codebases never disagree.

## The order

```
Change request
  → 1. Metric dictionary / UX spec        what changes and why (agreed)
  → 2. API contract                        only if a shape changes (agreed with backend)
  → 3. Backend                             rule, schema, test
  → 4. Frontend                            model, catalogue label, sample data, view-model, view
  → 5. Wireframe                           same change in Main.dc.html (skip only if "code only")
  → 6. Change log                          one line below
```

Steps 3 and 4 can run in parallel once step 2 is agreed: the frontend updates sample data to the new shape.

## Change request template

```
Title:        e.g. "Show failed questions as N / M"
Page/section: Executive › Answered without errors
Why:          what the reader gets wrong or can't see today
Change:       the new behaviour, in plain words
Documents:    dictionary rows / UX spec section / contract fields affected
Scope:        code + wireframe | code only
Agreed by:    name, date
```

## Kinds of change and what they touch

| Kind | Dictionary | Contract | Backend | Frontend | Wireframe |
| --- | --- | --- | --- | --- | --- |
| Rename a label or (i) text | ✔ | | | catalogue | ✔ |
| New or changed formula | ✔ | | rule + test | sample data | ✔ |
| New figure or field | ✔ | ✔ | rule + schema + test | model + catalogue + sample + view | ✔ |
| Layout or chart change | | | | view | ✔ |
| Feature paused | | | | switch (`*_ENABLED`) | TBD or hidden |
| Threshold or price | dashboard.json value | | config | domain.ts mirror | ✔ if shown |

## Change log

| Date | Change | Backend PR | Frontend PR | Wireframe |
| --- | --- | --- | --- | --- |
| | | | | |
