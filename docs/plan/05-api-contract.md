# 5. API contract (frontend side)

Agreed with the backend before either side builds. The backend implements it; the frontend builds against sample
data that returns exactly these shapes. A change to a shape is a change to this file first (see step 8).

## Conventions

- Base URL from `VITE_API_BASE_URL`; empty = sample mode.
- JSON, camelCase field names.
- Data endpoints answer `{ data, meta: { dataVersion, dataThrough, generatedAt } }`.
- Errors answer `{ code, message }` with a 4xx or 5xx status; the UI shows `message` only in development.
- Browser caching: weak `ETag` + `Cache-Control: private, no-cache`; `/freshness` is `no-store`.

## Query parameters sent by every data request

| Param | Example | Notes |
| --- | --- | --- |
| `assistant` | `Cristal` | |
| `from`, `to` | `2026-11-01`, `2026-11-30` | Selected period, inclusive, UTC days |
| `prevFrom`, `prevTo` | `2026-10-01`, `2026-10-31` | Previous period; may differ in length (this month) |
| `channel` | `all`, `Teams`, `Copilot (web)` | |
| `person` | name or empty | |
| `type` | `all`, `C`, `G` | Company data / general |
| `result` | `all`, `ok`, `fail` | |

## Shared shapes

```ts
interface Metric {
  key: string;                 // matches the metric dictionary
  value: number | null;
  previous: number | null;
  unit: 'count' | 'pct' | 'seconds' | 'usd' | 'decimal' | 'tokens';
  better: 'up' | 'down' | 'none';
  scalable: boolean;           // totals: adjusted per day when periods differ in length
  text?: string;               // shown instead of the number, e.g. "19 / 223"
  note?: string;               // one-line explanation
  unavailableReason?: string;  // shown when value is null because data isn't connected
}
interface TimeSeries {
  granularity: 'day' | 'week';
  points: { from: string; to: string; values: Record<string, number | null>; questions?: number }[]; // week = Mon–Sun, clipped
}
interface BreakdownItem { label: string; value: number; detail?: string; lo?: number; hi?: number } // lo/hi: band for drill-down
```

## Endpoints

| Endpoint | Returns (model in `src/models/`) | Used by |
| --- | --- | --- |
| `GET /api/v1/freshness` | `Freshness` { dataVersion, dataThrough, lastLoadedAt, status: ok \| delayed } | Header, every query key |
| `GET /api/v1/meta` | `FilterOptions` { assistants, channels, people, releases, firstDate, lastDate } | Filter bar |
| `GET /api/v1/overview` | Question and conversation counts for the filters | Filter bar count line |
| `GET /api/v1/executive/summary` | `ExecSummary` { tiles[5], changes: Metric[], problems } | Summary card |
| `GET /api/v1/executive/adoption` | `AdoptionSection` | Adoption |
| `GET /api/v1/executive/quality` | `QualitySection` (shape only until connected) | Answer quality |
| `GET /api/v1/executive/experience` | `ExperienceSection` (incl. waitBands) | User experience |
| `GET /api/v1/executive/reliability` | `ReliabilitySection` (incl. causes) | Answered without errors |
| `GET /api/v1/executive/cost` | `CostSection` (incl. costIncurred series) | Cost incurred |
| `GET /api/v1/operations/summary` | `IssueCounts` | Issues tiles |
| `GET /api/v1/operations/issues/{box}` | Paged list; `search`, `cursor`, `limit`, focus params | Issue tables |
| `GET /api/v1/operations/{section}` | `OpsSections[section]`; `granularity` or `rows` options | Operations sections |
| `GET /api/v1/explorer/conversations` | Paged conversations | Explorer column 1 |
| `GET /api/v1/explorer/conversations/{id}` | Questions in a conversation | Explorer column 2 |
| `GET /api/v1/explorer/turns/{turnId}/flow` | Steps with timings; inputs/outputs on demand | Explorer columns 3–4 |

Summary tile:

```ts
interface GlanceTile {
  section: 'adoption' | 'quality' | 'experience' | 'reliability' | 'cost';
  value: number | null; previous: number | null; unit: Metric['unit'];
  target: number | null;
  status: 'on_track' | 'growing' | 'watch' | 'slowing' | 'attention' | 'unavailable' | 'none';
}
```

Every enum value the backend can send must exist in the frontend type before the backend sends it.

## Keeping the two sides in step

- **Source of truth:** the backend's OpenAPI document (`/openapi.json`), saved in the backend repo as
  `contract/openapi.json` and checked by a backend test.
- **Frontend types:** generated from that file (`npm run gen:api` with `openapi-typescript`) into
  `src/models/generated/`; the hand-written models in `src/models/` are built on the generated types, so a field
  renamed or removed by the backend fails the frontend type check.
- **Sample data:** `src/services/mock/` returns the same shapes and follows the metric dictionary's rules, so sample
  mode and live mode look identical.
