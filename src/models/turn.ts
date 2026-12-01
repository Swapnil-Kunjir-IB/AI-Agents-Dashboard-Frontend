/** Kind of question: C = needed company data (Cristal), G = general (Copilot or another agent). */
export type QuestionType = 'C' | 'G';

/**
 * One question (turn) as the app uses it. Built from an E2eTraceRow by the data source;
 * the mock source builds it directly.
 */
export interface Turn {
  id: number;
  /** Whole days since 1 Jan 1970 (local), for fast window filtering. */
  day: number;
  /** HH:MM, local. */
  time: string;
  person: string;
  email: string;
  channel: string;
  assistant: string;
  model: string;
  conv: string;
  q: string;
  type: QuestionType;
  /** Data area the question touched (company-data questions only, '—' otherwise). */
  area: string;
  /** Total wait in seconds (execution_duration_ms / 1000). */
  wait: number;
  ok: boolean;
  /** Cristal model calls (databricks_llm_calls). */
  steps: number;
  /** Cristal model cost at the default rate, USD. */
  cost: number;
  /** Quality check scores 0..1, company-data questions only. Dummy until eval tags exist. */
  corr: number | null;
  comp: number | null;
  grnd: number | null;
  /** User feedback: 1 thumbs-up, 0 thumbs-down, null not rated. Dummy until feedback lands. */
  happy: 0 | 1 | null;
  /** Failure cause (one of the ERR constants) or '' when ok. */
  err: string;
  /** Copilot said it could not help although nothing failed. */
  cant: boolean;
  /** Part of the forced schema-change disruption in the sample data. */
  schema?: boolean;
}
