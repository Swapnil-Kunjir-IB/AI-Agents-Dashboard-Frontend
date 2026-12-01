/**
 * Operations › summary and Issues endpoints.
 *
 *   GET /api/v1/operations/issues                ?{DashboardQuery}
 *       → counts for the nine boxes (one request)
 *   GET /api/v1/operations/summary               ?{DashboardQuery}
 *       → figure, status and one line per area for the left column (one request)
 *   GET /api/v1/operations/issues/{box}          ?{DashboardQuery}&search&cursor&limit&focusKind&focusValue&focusLo&focusHi
 *       → one list, 50 rows at a time, newest/worst first; search and drill-down focus applied on the server
 *
 * Content fields (question text) come back null for roles that may not see content.
 */

import type { MetricUnit } from './api';

export type IssueBox =
  | 'disruptions' | 'recurringErrors' | 'failed' | 'slow' | 'lowScore' | 'thumbsDown' | 'expensive' | 'accessDenied' | 'missingTrace';

export const ISSUE_BOXES: IssueBox[] = ['disruptions', 'recurringErrors', 'failed', 'slow', 'lowScore', 'thumbsDown', 'expensive', 'accessDenied', 'missingTrace'];

export interface IssueCounts {
  counts: Record<IssueBox, number>;
  disruptions: { count: number; totalMinutes: number; avgRecoveryMinutes: number; peopleAffected: number; previousCount: number | null };
}

/** Drill-down focus sent with a list request (from an Executive chart). */
export type IssueFocusKind = 'failureCause' | 'qualityIssue' | 'waitBand';
export interface IssueListParams {
  search?: string;
  cursor?: string;
  limit?: number;
  focusKind?: IssueFocusKind;
  focusValue?: string;
  focusLo?: number;
  focusHi?: number;
}

/** A row that points at one question, so "View" can open it in the Conversation explorer. */
interface TurnRef {
  /** e2e_trace_id */
  turnId: string;
  conversationId: string;
}

/** Disruptions box: three or more failures with the same cause, each within 45 minutes of the last. */
export interface DisruptionRow extends TurnRef {
  startedAt: string;
  nextSuccessAt: string;
  /** Upper limit: time until the same kind of question next worked. */
  minutes: number;
  cause: string;
  failedQuestions: number;
  people: number;
  firstError: string;
}

/** Recurring errors box: failures grouped by normalised error message. turnId points at the latest one. */
export interface RecurringErrorRow extends TurnRef {
  signature: string;
  step: string;
  times: number;
  firstSeen: string;
  lastSeen: string;
  thisWeek: number;
  lastWeek: number;
  status: 'new' | 'ongoing' | 'stopped';
}

/** Every other box: one question, with the fields that box shows. */
export interface TurnIssueRow extends TurnRef {
  time: string;
  person: string;
  /** null when the caller may not see question text. */
  question: string | null;
  failedStep?: string;
  errorMessage?: string;
  waitSeconds?: number;
  copilotSeconds?: number;
  cristalSeconds?: number;
  slowestStep?: string;
  slowestStepSeconds?: number;
  issue?: string;
  trustScore?: number | null;
  reviewStatus?: string;
  modelCalls?: number;
  tokens?: number;
  cost?: number;
  dataAskedFor?: string;
  hasAnswer?: boolean;
}

export type IssueRow = DisruptionRow | RecurringErrorRow | TurnIssueRow;

export interface IssueList<R extends IssueRow = IssueRow> {
  rows: R[];
  /** Rows matching the list, search and focus (for "Showing 50 of 63"). */
  total: number;
  /** Pass back as cursor for the next 50; null at the end. */
  nextCursor: string | null;
}

// ---------- summary for the left column ----------

export type OpsAreaId = 'issues' | 'early-warnings' | 'performance' | 'failures' | 'sql-health' | 'quality-checks' | 'consumption' | 'usage' | 'data-freshness' | 'telemetry' | 'releases';
export type OpsAreaStatus = 'on_track' | 'watch' | 'attention' | 'none';

/** One row of the Operations left column: headline figure, status and a short description line. */
export interface OpsAreaSummary {
  id: OpsAreaId;
  value: number | null;
  unit: MetricUnit;
  /** For unit 'text' ("92 / 100", "14:00"). */
  text?: string;
  status: OpsAreaStatus;
  /** Replaces the status word when status is 'none' ("Busiest weekday Wed", "Latest: Cristal v1.4"). */
  statusText?: string;
  /** "median · 95th pct 1 min 0 sec" */
  detail: string;
}

/** GET /operations/summary — one call for the whole left column. */
export interface OpsSummary {
  questions: number;
  failed: number;
  waitingReview: number;
  areas: OpsAreaSummary[];
}
