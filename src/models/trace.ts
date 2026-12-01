/**
 * One row of smbc_llm_ops.t2s_traces.e2e_trace_unified, as the backend will return it.
 * Column names are kept exactly as in Unity Catalog so the API can pass rows through untouched.
 */
export interface E2eTraceRow {
  e2e_trace_id: string;
  conversation_id: string;
  session_id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  channel: string;
  agent_name: string;
  request_time: string; // ISO timestamp
  response_time: string | null;
  execution_duration_ms: number | null;
  state: string; // 'OK' | 'ERROR' | ...
  request: string;
  response: string | null;
  copilot_model: string | null;
  copilot_tools_called: string[] | null;
  uses_databricks: boolean;
  databricks_trace_id: string | null;
  match_method: string | null;
  match_score: number | null;
  databricks_duration_ms: number | null;
  databricks_state: string | null;
  databricks_models: string[] | null;
  databricks_llm_calls: number | null;
  databricks_tools_called: string[] | null;
  databricks_sql: string | null;
  databricks_input_tokens: number | null;
  databricks_output_tokens: number | null;
  databricks_total_tokens: number | null;
  databricks_tool_errors: number | null;
  span_count: number | null;
  spans: unknown[] | null;
}
