/**
 * Request and response shapes shared by every endpoint.
 * The backend owns every formula and target; the UI sends resolved filters and formats what comes back.
 */
import type { Filters } from './filters';

/** What every data request carries: the global filters, with the windows already resolved to dates (UTC days). */
export interface DashboardQuery {
  assistant: string;
  channel: string;
  person: string;
  type: Filters['type'];
  result: Filters['result'];
  /** Current window, ISO dates, inclusive. */
  from: string;
  to: string;
  /** Comparison window, ISO dates; absent when there is no comparison. */
  prevFrom?: string;
  prevTo?: string;
}

// ---------- envelope + freshness ----------

export interface ResponseMeta {
  /** Changes after every pipeline run. Part of every cache key. */
  dataVersion: string;
  /** Latest trace included in the summary tables, ISO timestamp (UTC). */
  dataThrough: string;
  /** When the backend built this response, ISO timestamp. */
  generatedAt: string;
}

/** Every endpoint answers { data, meta }. Errors answer { code, message } with an HTTP error status. */
export interface ApiResponse<T> { data: T; meta: ResponseMeta }
export interface ApiErrorBody { code: string; message: string }

export interface Freshness {
  dataVersion: string;
  dataThrough: string;
  /** When the last pipeline run finished. */
  lastLoadedAt: string;
  /** 'delayed' when no run has finished for more than twice the schedule. */
  status: 'ok' | 'delayed';
}

// ---------- building blocks ----------

export type MetricUnit = 'count' | 'pct' | 'seconds' | 'usd' | 'decimal' | 'tokens' | 'text';
/** Which direction is good. 'none' = neutral (shown in grey). */
export type Better = 'up' | 'down' | 'none';

/** One figure for the current window and the comparison window. Formatting and the comparison line are done in the UI. */
export interface Metric {
  key: string;
  value: number | null;
  previous: number | null;
  unit: MetricUnit;
  better: Better;
  /** Counts that should be scaled when comparing windows of different lengths (versions). */
  scalable: boolean;
  /** Why value is null, e.g. "Needs at least 7 days of data". */
  unavailableReason?: string;
  /** Extra line under the figure, e.g. "Average recovery 42 min". */
  note?: string;
  /** For unit 'text': the value as the backend wants it shown (e.g. "92 / 100", "13:00", "Mon"). */
  text?: string;
  /** Warning badge when the figure needs a data source that is not connected yet, e.g. "Needs Copilot Studio billing". */
  badge?: string;
}

export type Granularity = 'day' | 'week';

/** One bucket on a time chart. */
export interface SeriesPoint {
  /** ISO dates, inclusive. A week bucket is Monday–Sunday, clipped to the window. */
  from: string;
  to: string;
  /** Values by series key; null = no data in this bucket. */
  values: Record<string, number | null>;
  /** How many questions the bucket is based on (for "too few to average" hints). */
  n: number;
}

export interface TimeSeries {
  granularity: Granularity;
  points: SeriesPoint[];
}

/** One row of a horizontal bar chart. */
export interface BreakdownItem {
  label: string;
  value: number;
  /** Extra detail for the tooltip, e.g. a cost split. */
  detail?: string;
  /** Range filter for drill-downs on banded charts (waiting time). */
  lo?: number;
  hi?: number;
}

// ---------- overview (count line) ----------

export interface OverviewCounts {
  questions: number;
  conversations: number;
  activeUsers: number;
  failed: number;
}

export interface Overview {
  current: OverviewCounts;
  previous: OverviewCounts | null;
}
