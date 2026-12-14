/**
 * Operations sections after Issues. One request per section, all under /api/v1/operations/…,
 * each taking {DashboardQuery} plus the options listed.
 *
 *   /early-warnings ?granularity      /performance ?granularity      /failures ?granularity
 *   /sql-health                       /quality-checks                /consumption ?granularity
 *   /usage ?rows=weekday|date         /data-freshness                /telemetry ?granularity
 *   /releases
 *
 * Every figure is a Metric. On Operations, `note` is the descriptive line under the figure;
 * when it is absent the UI shows the comparison with the previous period instead.
 */
import type { BreakdownItem, Granularity, Metric, TimeSeries } from './api';

export interface ByGranularity { granularity: Granularity }

export interface EarlyWarningsSection {
  metrics: Metric[]; // tokensPerAnswer, tokensPerCall, largestPrompt, busiestHourLoad, maxConcurrent, throttled
  /** values: perAnswer, perCall (input tokens) */
  promptSize: TimeSeries;
  /** values: busiestHour, throttled */
  peakLoad: TimeSeries;
}

export interface PerformanceSection {
  metrics: Metric[]; // medianWait, p95Wait, copilotTimeShare, cristalTimeShare, handoffTimeShare, handoff
  /** values: copilot, handoff, cristal, other — average seconds per question */
  timeSplit: TimeSeries;
  /** values: median, p95 — seconds; null when fewer than 3 questions */
  waits: TimeSeries;
  /** Average seconds per step */
  slowestSteps: BreakdownItem[];
}

export interface FailuresSection {
  metrics: Metric[]; // failureRate, cristalFailures, copilotFailures, accessDenied, fixedOnRetry, missingTraces
  /** values keyed by cause short label (Cristal error, Service down, …, Access denied) */
  byCause: TimeSeries;
  causeKeys: string[];
  whereItBroke: BreakdownItem[];
}

export interface SqlHealthSection {
  metrics: Metric[]; // rightFirstTime, sqlFailed, sqlFixedOnRetry, noRows, slowQueries
  whyQueriesFail: BreakdownItem[];
}

export interface QualityChecksSection {
  metrics: Metric[]; // latestCheck, gotWorse, needsReview, reviewed, reviewerAgreement
  /** One point per nightly run. values: passed, failedOrReview */
  nightlyRuns: TimeSeries;
  reviewProgress: BreakdownItem[];
}

export interface ConsumptionSection {
  metrics: Metric[]; // copilotModelCalls, copilotToolCalls, copilotCredits, cristalModelCalls, cristalToolCalls, cristalTokens, costPerQuestionOps, wastedSpendOps, endpointPerDay
  wastedSpend: BreakdownItem[];
  wastedNote: string;
  /** values: copilot, cristal — USD */
  costSplit: TimeSeries;
}

export type HeatmapRows = 'weekday' | 'date';
export interface UsageSection {
  metrics: Metric[]; // busiestHour, busiestWeekday, outsideHours, teamsShare, tablesUsed
  heatmap: { rows: HeatmapRows; weeks: number; rowsData: { label: string; cells: number[] }[]; max: number };
  /** detail = table name */
  dataAreas: BreakdownItem[];
}

export interface FreshnessTable { name: string; hoursSinceRefresh: number; stale: boolean; questions: number }
export interface DataFreshnessSection {
  metrics: Metric[]; // tablesAvailable, staleTables, staleTablesUsed, answersOnStale
  /** Stalest first. */
  tables: FreshnessTable[];
}

export interface TelemetrySection {
  metrics: Metric[]; // lastDataReceived, tracesLinked, notLinked, feedbackJoined, qualityJoined, storageUsed, storagePerDay, telemetryCost
  /** values.linked (0–100) */
  linking: TimeSeries;
  linkingTarget: number;
  /** values.gb — running total, not affected by filters */
  storage: TimeSeries;
}

export interface ReleaseRow {
  agent: string;
  ver: string;
  liveFrom: string;
  liveTo: string;
  note: string;
  questions: number;
  answeredShare: number | null;
  avgWait: number | null;
  trustScore: number | null;
  costPerQuestion: number | null;
}
export interface ReleasesSection { rows: ReleaseRow[] }

/** Section name in the URL → its response type. */
export interface OpsSections {
  'early-warnings': EarlyWarningsSection;
  performance: PerformanceSection;
  failures: FailuresSection;
  'sql-health': SqlHealthSection;
  'quality-checks': QualityChecksSection;
  consumption: ConsumptionSection;
  usage: UsageSection;
  'data-freshness': DataFreshnessSection;
  telemetry: TelemetrySection;
  releases: ReleasesSection;
}
export type OpsSectionName = keyof OpsSections;
/** Options a section accepts: { granularity } or { rows }. */
export type OpsSectionParams = { granularity?: Granularity; rows?: HeatmapRows };
