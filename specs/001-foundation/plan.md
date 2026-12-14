# Implementation Plan: Foundation

**Branch**: `{YYYYMMDD}/{name}/001-foundation` · **Spec**: [spec.md](spec.md)

## Summary
Create the project, theme, building blocks, page frame with routing, and the test runners every later feature uses.

## Technical context
| Item | Value |
| --- | --- |
| Language | TypeScript 5 (strict), React 19 |
| Build | Vite |
| Routing | TanStack Router |
| UI | shadcn/ui (Radix) + Tailwind CSS v4 |
| Charts | Recharts |
| Testing | Vitest + Testing Library (unit), Playwright (end-to-end) |
| Target | Desktop browsers (Edge, Chrome), from 1280 px |
| Constraints | No browser storage; colours from tokens only |

## Constitution Check
| Principle | Status | Note |
| --- | --- | --- |
| I Spec before code | ✅ | This plan |
| II One source of truth | ✅ | `metricCatalog.ts` and `domain.ts` created empty here, filled by later features |
| III Contract first | n/a | No data in this feature |
| IV Layered MVVM | ✅ | Folder layout below |
| V Test first | ✅ | Runners and first tests in Phase 1 |
| VI Honest UI | ✅ | TBD actions (US3) |
| VII Privacy | ✅ | `.env.example` only |
| VIII Accessible | ✅ | Contrast checked on tokens; keyboard check in e2e |
| IX Design with code | ✅ | Frame matches wireframe header and tabs |

## Project structure
```
src/
  app/          App.tsx, router.tsx, queryClient.ts
  theme/        tokens.css, index.css, chartColors.ts, tokenCatalog.ts
  components/
    ui/         shadcn primitives (button, badge, card, select, popover, tooltip, sonner, skeleton, input, label)
    common/     SectionCard, KpiGrid, StatBox, InfoTip, NoteBanner, FilterSelect, SegmentedControl,
                FilterChip, DataTable, CollapsiblePanel, PageContainer, index.ts
    charts/     ChartCard, TimeChart, BarList
  viewmodels/   useAppShellVM.ts
  views/
    layout/     AppShell.tsx, ErrorScreen.tsx
    executive/  ExecutivePage.tsx (empty)
    operations/ OperationsPage.tsx (empty)
    explorer/   ExplorerPage.tsx (empty)
    pages/      StyleGuidePage.tsx
  lib/          utils.ts (cn), format.ts
scripts/check-colors.mjs
tests/unit/     (Vitest)        tests/e2e/   (Playwright)
```

## Design decisions
| Decision | Why | Alternatives rejected |
| --- | --- | --- |
| shadcn/ui copied into the repo | We own and restyle the components | A packaged component library (harder to theme) |
| Tokens as CSS variables, Tailwind reads them | One file to rebrand or add dark mode | Colours in component code |
| Colour check as a script in the build | Enforces principle VIII automatically | Code review only |
| Header actions as TBD | Honest about scope (principle VI) | Hiding them (users ask where they are) |

## Complexity tracking
None.
