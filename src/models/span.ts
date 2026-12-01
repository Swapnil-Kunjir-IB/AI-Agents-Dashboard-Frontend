/** One step inside a question's end-to-end trace (Copilot spans from App Insights, Cristal spans from MLflow). */
export interface Span {
  name: string;
  /** 0 = the whole turn; children are deeper. */
  depth: number;
  source: 'Copilot' | 'Cristal';
  kind: 'Chain' | 'LLM' | 'Tool' | 'Agent' | 'Missing';
  startMs: number;
  durationMs: number;
  status: 'OK' | 'ERROR' | 'UNKNOWN';
  error: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
  cost: number;
  /** Content fields; null for roles that may not see content. */
  input: string | null;
  output: string | null;
}
