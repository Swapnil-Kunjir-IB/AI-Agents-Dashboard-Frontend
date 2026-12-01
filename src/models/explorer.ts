/**
 * Conversation explorer endpoints. Each level loads only when the user opens it.
 *
 *   GET /api/v1/explorer/conversations       ?{DashboardQuery}&search&user&outcome&channel&tool&focusKind&focusValue&cursor&limit
 *       → newest first, 50 at a time. Search covers conversation ID, person, email, question text and trace IDs.
 *   GET /api/v1/explorer/conversations/{id}  → every question in the conversation (not limited to the window)
 *   GET /api/v1/explorer/turns/{turnId}/flow → the end-to-end steps of one question
 *
 * Content fields (question, answer, step inputs and outputs) are null for roles that may not see content.
 */
import type { Span } from './span';

export type ExplorerOutcome = 'all' | 'ok' | 'fail' | 'denied' | 'slow';

export interface ExplorerFilters {
  search: string;
  user: string; // 'all' or a person
  outcome: ExplorerOutcome;
  channel: string; // 'all' or a channel
  tool: string; // 'all' or a tool label
}

export interface ConversationListParams extends Partial<ExplorerFilters> {
  /** From a drill-down: 'tool' | 'dataArea' | 'conversation'. */
  focusKind?: 'tool' | 'dataArea' | 'conversation';
  focusValue?: string;
  cursor?: string;
  limit?: number;
}

export interface ConversationSummary {
  id: string;
  person: string;
  email: string;
  channel: string;
  startedAt: string;
  questions: number;
  /** Questions that failed or took over a minute. */
  withProblem: number;
}

export interface ConversationList {
  rows: ConversationSummary[];
  total: number;
  /** How many of `total` have at least one question that failed or took over a minute. */
  withProblemTotal: number;
  nextCursor: string | null;
}

export type TurnOutcome = 'Answered' | 'Slow' | 'Failed' | 'Access denied';

export interface TurnSummary {
  /** e2e_trace_id */
  turnId: string;
  /** databricks_trace_id; null when Cristal was not called or no trace was matched. */
  cristalTraceId: string | null;
  cristalTrace: 'linked' | 'missing' | 'not-called';
  time: string;
  question: string | null;
  answer: string | null;
  outcome: TurnOutcome;
  waitSeconds: number;
  tool: string;
  feedback: 'up' | 'down' | null;
  /** How the Cristal trace was matched to the Copilot call ('Session ID', 'Question text', 'Time window'); null when not called or not matched. */
  traceMatch: string | null;
  /** Trust score from the automatic checks, 0–1; null when not checked. */
  trustScore: number | null;
}

export interface ConversationDetail {
  id: string;
  person: string;
  email: string;
  channel: string;
  startedAt: string;
  turns: TurnSummary[];
}

export interface FlowSpan extends Span {
  spanId: string;
  /** Copilot spans carry the Copilot trace ID, Cristal spans the Cristal (MLflow) trace ID. */
  traceId: string;
}

export interface TurnFlow {
  turnId: string;
  cristalTraceId: string | null;
  totalMs: number;
  /** Time in Copilot vs Cristal; null when Cristal was not involved or its trace is missing. */
  split: { copilotMs: number; cristalMs: number } | null;
  spans: FlowSpan[];
}
