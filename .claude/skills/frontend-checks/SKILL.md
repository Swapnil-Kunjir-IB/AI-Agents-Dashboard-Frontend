---
name: frontend-checks
description: Check the dashboard UI before a commit or PR in AI-Agents-Dashboard-Frontend - type check, colour check, build, and a look in the browser in sample and live mode.
---

# Frontend checks

## Commands

```bash
npm install
npm run typecheck      # tsc -b --noEmit, strict
npm run check:colors   # no hard-coded colours outside src/theme
npm run build          # both of the above, then vite build
npm run dev            # http://localhost:5173
```

## Look at it in both modes

1. **Sample mode**: leave `VITE_API_BASE_URL` empty in `.env`, restart `npm run dev`.
2. **Live mode**: set `VITE_API_BASE_URL` to the backend (default `http://localhost:8000`), start the backend, restart Vite.

In each, open Executive, Operations and the explorer, switch the period (including This month), and click one
drill-down link. The browser console should have no errors.

## Rules

- No secrets in `.env` committed; `.env.example` lists names only.
- Nothing written to localStorage, sessionStorage or IndexedDB.
- Colours from `src/theme/tokens.css` and `src/theme/chartColors.ts` only.
- After changing `.env`, restart Vite; it reads env only at start.
