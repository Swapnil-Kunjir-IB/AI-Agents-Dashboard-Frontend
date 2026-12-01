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
/** 'unavailable' = the area's data source isn't connected yet (shown in grey, no status judgement). */
export type GlanceStatus = 'on_track' | 'watch' | 'attention' | 'growing' | 'slowing' | 'unavailable';

export interface GlanceTile {
  section: ExecSectionId;
  value: number | null;
  previous: number | null;
  unit: MetricUnit;
  status: GlanceStatus;
  /** Target the status is judged against, in the same unit (null = no target, e.g. adoption). */
  target: number | null;
  /** Cost only: spent so far this month, for "61% of budget used". */
  spentSoFar?: number;
}

export interface ExecSummary {
  tiles: GlanceTile[];
  /** Inputs for the one-sentence summary. */
  headline: { answered: number; questions: number; people: number; usedCompanyData: number; spend: number };
}

// ---------- sections ----------

export type AdoptionCount = 'users' | 'conversations' | 'questions';
export interface AdoptionParams { granularity: Granularity; count: AdoptionCount }
export interface AdoptionSection {
  metrics: Metric[]; // activeUsers, regularUsers, regularShare, returningShare, newUsers, conversations, questions, companyDataShare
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
  metrics: Metric[]; // answeredShare, failed, endedAfterProblem, peopleAffected, outageDays, accessDenied, disruptions, cristalFailures
  /** values: answered, failed. */
  answeredVsFailed: TimeSeries;
  causes: BreakdownItem[];
}

export interface CostParams { granularity: Granularity }
export interface MonthSpend {
  /** First day of the current calendar month, ISO. */
  month: string;
  daysInMonth: number;
  /** Day of month the actuals run to. */
  throughDay: number;
  /** Spend per day of month, index 0 = day 1, up to throughDay. */
  daily: number[];
  /** Recent average daily spend used for the forecast. */
  forecastDaily: number;
  budget: number;
}
export interface CostSection {
  metrics: Metric[]; // costPerQuestion, costPerUser, cristalShare, wastedSpend, periodSpend
  month: MonthSpend;
  byService: BreakdownItem[];
  /** values.costPerQuestion */
  costPerQuestion: TimeSeries;
}
