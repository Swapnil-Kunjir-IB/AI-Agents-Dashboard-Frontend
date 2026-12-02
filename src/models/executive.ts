/**
 * Executive summary endpoints. One request per section so sections load, fail and refresh independently.
 *
 *   GET /api/v1/executive/summary      ?{DashboardQuery}
 *   GET /api/v1/executive/adoption     ?{DashboardQuery}&granularity&count
 *   GET /api/v1/executive/quality      ?{DashboardQuery}
 *   GET /api/v1/executive/experience   ?{DashboardQuery}&granularity&questionType
 *   GET /api/v1/executive/reliability  ?{DashboardQuery}&granularity
 *   GET /api/v1/executive/cost         ?{DashboardQuery}&granularity
 */
import type { BreakdownItem, Granularity, Metric, MetricUnit, TimeSeries } from './api';

export type ExecSectionId = 'adoption' | 'quality' | 'experience' | 'reliability' | 'cost';
/** 'unavailable' = the area's data source isn't connected yet; 'none' = no target to judge against (cost incurred). */
export type GlanceStatus = 'on_track' | 'watch' | 'attention' | 'growing' | 'slowing' | 'unavailable' | 'none';

export interface GlanceTile {
  section: ExecSectionId;
  value: number | null;
  previous: number | null;
  unit: MetricUnit;
  status: GlanceStatus;
  /** Target the status is judged against, in the same unit (null = no target, e.g. adoption). */
  target: number | null;
}

/** Concrete problems in the period, for Needs attention. */
export interface SummaryProblems {
  failed: number;
  /** Questions the failures are out of (blocked access left out). */
  counted: number;
  topCause: string | null;
  slow: number;
  slowSeconds: number;
  denied: number;
  /** Answers flagged by quality checks or a thumbs-down; null until those sources are connected. */
  flagged: number | null;
}

export interface ExecSummary {
  tiles: GlanceTile[];
  /** Kept by the backend for older screens; the Summary no longer shows a sentence. */
  headline: { answered: number; questions: number; people: number; usedCompanyData: number; spend: number };
  /** Figures other than the five tiles, with previous values: improved ones go to Going well, worse ones to Needs attention. */
  changes: Metric[];
  problems: SummaryProblems;
}

// ---------- sections ----------

export type AdoptionCount = 'users' | 'conversations' | 'questions';
export interface AdoptionParams { granularity: Granularity; count: AdoptionCount }
export interface AdoptionSection {
  metrics: Metric[]; // dau, mau, stickiness, newUsers, conversations, questions, companyDataShare
  /** values.count = the chosen count per bucket. */
  useOverTime: TimeSeries;
  tools: BreakdownItem[];
  dataAreas: BreakdownItem[];
}

export interface QualityCheckRun {
  lastRunAt: string;
  passed: number;
  total: number;
  gotWorse: number;
  nextRunAt: string;
}
export interface QualitySection {
  metrics: Metric[]; // trustScore, accuracy, groundedness, completeness, checkedShare, thumbsDownRate
  /** values: trust, accuracy, groundedness, completeness (0–100). Daily under 21 days, weekly above. */
  trend: TimeSeries;
  /** Answers under the quality threshold or thumbs-down, each counted once under its biggest issue. */
  issues: BreakdownItem[];
  targets: { trust: number; watchBelow: number; issueThreshold: number };
  latestCheck: QualityCheckRun | null;
}

export type ExperienceQuestionType = 'all' | 'C' | 'G';
export interface ExperienceParams { granularity: Granularity; questionType: ExperienceQuestionType }
export interface ExperienceSection {
  metrics: Metric[]; // avgWait, slowShare, positiveFeedback, feedbackShare
  /** values.avgWait in seconds; null when fewer than 3 questions in the bucket. */
  waitTrend: TimeSeries;
  /** lo/hi in seconds. */
  waitBands: BreakdownItem[];
  slowSeconds: number;
}

export interface ReliabilityParams { granularity: Granularity }
export interface ReliabilitySection {
  metrics: Metric[]; // answeredShare, failed (text: "N / M"), endedAfterProblem, peopleAffected, accessDenied, cristalFailures
  /** values: answered, failed. */
  answeredVsFailed: TimeSeries;
  causes: BreakdownItem[];
}

export interface CostParams { granularity: Granularity }
export interface CostSection {
  metrics: Metric[]; // costPerQuestion, costPerUser, cristalShare, wastedSpend, periodSpend (cost incurred)
  /** values.cost: cost incurred per day or week in the selected period. No forecast or budget. */
  costIncurred: TimeSeries;
  byService: BreakdownItem[];
  /** values.costPerQuestion */
  costPerQuestion: TimeSeries;
}
