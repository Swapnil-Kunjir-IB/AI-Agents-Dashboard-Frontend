/**
 * Sample end-to-end traces (Copilot + Cristal steps) for each sample question, same as the wireframe.
 * The backend reads these from e2e_trace_unified.spans. Delete with the rest of services/mock.
 */
import { ERR, type Span, type Turn } from '@/models';
import { toolOf } from './rules';
import { wireframeDay } from './sampleData';

export const TABLE_BY_AREA: Record<string, string> = {
  Orders: 'samples.tpch.orders', Customers: 'samples.tpch.customer', 'Line items': 'samples.tpch.lineitem', Nations: 'samples.tpch.nation', Exposure: 'risk.exposure_daily',
};
export const SQL_BY_AREA: Record<string, string> = {
  Orders: "SELECT date_format(o_orderdate, 'MMMM') AS month, count(*) AS orders\nFROM samples.tpch.orders\nGROUP BY 1 ORDER BY 2 DESC LIMIT 5",
  Customers: 'SELECT c_mktsegment, count(*) AS customers\nFROM samples.tpch.customer\nGROUP BY 1 ORDER BY 2 DESC',
  'Line items': 'SELECT avg(l_discount) AS avg_discount\nFROM samples.tpch.lineitem',
  Nations: 'SELECT n_name, count(*) AS customers\nFROM samples.tpch.customer JOIN samples.tpch.nation ON c_nationkey = n_nationkey\nGROUP BY 1 ORDER BY 2 DESC LIMIT 10',
  Exposure: 'SELECT counterparty, sum(exposure_amt) AS exposure\nFROM risk.exposure_daily\nWHERE as_of = current_date() - 1\nGROUP BY 1 ORDER BY 2 DESC LIMIT 10',
};

export const turnIdOf = (r: Turn) => 'tr-' + ((Math.imul(r.id, 2654435761) >>> 0).toString(16) + 'a3f9').slice(0, 10);
export const answerOf = (r: Turn) =>
  !r.ok ? 'No answer was returned. ' + r.err + '.'
    : r.type === 'C' ? 'A short summary with a table of figures from the ' + r.area.toLowerCase() + ' data, followed by the SQL that was used.'
      : /PowerPoint/.test(r.q) ? 'A one-slide PowerPoint with the chart was created and shared.'
        : /email/i.test(r.q) ? 'A draft email with the numbers, ready to send.' : 'Done, here is the result.';
export const noTrace = (r: Turn) => r.err === ERR.TRACE || (r.type === 'C' && r.ok && r.id % 41 === 0);

const cache = new Map<number, Span[]>();

export function spansOf(r: Turn): Span[] {
  const hit = cache.get(r.id);
  if (hit) return hit;
  const T = r.wait * 1000, S: Span[] = [];
  const add = (name: string, depth: number, source: Span['source'], kind: Span['kind'], a: number, b: number, o: Partial<Span> = {}) =>
    S.push({
      name, depth, source, kind, startMs: a * T, durationMs: Math.max(1, (b - a) * T), status: 'OK', error: '', model: '', tokensIn: 0, tokensOut: 0, cost: 0,
      input: kind === 'Chain' ? 'messages: [user: "' + r.q + '"]' : '', output: kind === 'Chain' ? 'Passed the updated messages to the next step' : '', ...o,
    });
  const ans = answerOf(r), tk = Math.round(r.steps * 1150 * (1 + (wireframeDay(r.day) + 30) * 0.006)), err = r.ok ? '' : r.err;
  const done = () => { cache.set(r.id, S); return S; };

  add('Copilot turn', 0, 'Copilot', 'Chain', 0, 1, { input: r.q, output: ans, status: err ? 'ERROR' : 'OK', error: err });
  add('Copilot orchestration', 1, 'Copilot', 'LLM', 0, 0.16, {
    model: 'Copilot (GPT-4o)', input: 'System instructions + conversation history + "' + r.q + '"',
    output: err === ERR.COPILOT ? '' : r.type === 'C' ? 'Tool call → Cristal { "question": "' + r.q + '" }' : 'Tool call → ' + toolOf(r),
    status: err === ERR.COPILOT ? 'ERROR' : 'OK', error: err === ERR.COPILOT ? 'Model returned an invalid tool call' : '',
  });
  if (err === ERR.COPILOT) return done();
  if (r.type === 'G') {
    if (toolOf(r) !== 'No tool (Copilot answered directly)') add('execute_tool · ' + toolOf(r), 1, 'Copilot', 'Tool', 0.18, 0.85, { input: '{ "request": "' + r.q + '" }', output: ans });
    add('Compose response', 1, 'Copilot', 'LLM', 0.86, 1, { model: 'Copilot (GPT-4o)', input: 'Tool results', output: ans });
    return done();
  }
  const toolErr = err === ERR.DOWN ? 'HTTP 503 Service Unavailable from the Cristal serving endpoint'
    : err === ERR.TIMEOUT ? 'Timed out after 120 s waiting for Cristal' : err === ERR.CRISTAL || err === ERR.DENIED ? 'Cristal returned an error' : '';
  add('execute_tool · Cristal', 1, 'Copilot', 'Tool', 0.18, 0.86, { input: '{ "question": "' + r.q + '" }', output: toolErr ? '' : ans, status: toolErr ? 'ERROR' : 'OK', error: toolErr });
  if (err === ERR.DOWN) return done();
  if (noTrace(r)) {
    S.push({ name: 'Cristal trace not found', depth: 2, source: 'Cristal', kind: 'Missing', startMs: 0.2 * T, durationMs: 0.6 * T, status: 'UNKNOWN',
      error: 'No matching Cristal trace for this turn (session, text and time signals did not match)', model: '', tokensIn: 0, tokensOut: 0, cost: 0, input: '', output: '' });
    add('Compose response', 1, 'Copilot', 'LLM', 0.87, 1, { model: 'Copilot (GPT-4o)', input: 'Tool results', output: ans });
    return done();
  }
  const sqlErr = err === ERR.CRISTAL
    ? (r.schema ? "[UNRESOLVED_COLUMN] A column named 'order_month' cannot be resolved"
      : ["[TABLE_OR_VIEW_NOT_FOUND] The table 'risk.exposure_daily_v2' cannot be found", "[PARSE_SYNTAX_ERROR] Syntax error at or near 'GROUP'", "[UNRESOLVED_COLUMN] A column named 'order_month' cannot be resolved"][r.id % 3])
    : err === ERR.DENIED ? 'PERMISSION_DENIED: user does not have SELECT on ' + TABLE_BY_AREA[r.area] : '';
  const cut = err === ERR.TIMEOUT;
  add('predict', 2, 'Cristal', 'Agent', 0.2, cut ? 0.86 : 0.84, { input: r.q, output: err ? '' : ans, status: err ? 'ERROR' : 'OK', error: sqlErr || (cut ? 'Still running when Copilot gave up' : '') });
  add('LangGraph', 3, 'Cristal', 'Chain', 0.2, cut ? 0.86 : 0.84);
  add('agent', 4, 'Cristal', 'Chain', 0.21, 0.34);
  add('call_model', 5, 'Cristal', 'Chain', 0.21, 0.34);
  add('ChatDatabricks', 6, 'Cristal', 'LLM', 0.21, 0.34, { model: 'Claude Sonnet (Databricks)', tokensIn: Math.round(tk * 0.45), tokensOut: Math.round(tk * 0.05), cost: r.cost * 0.4, input: 'System prompt + "' + r.q + '"', output: 'Tool call → describe_table("' + TABLE_BY_AREA[r.area] + '")' });
  add('should_continue', 4, 'Cristal', 'Chain', 0.34, 0.341);
  add('tools', 4, 'Cristal', 'Tool', 0.35, cut ? 0.86 : 0.6);
  add('describe_table', 5, 'Cristal', 'Tool', 0.35, 0.42, { input: TABLE_BY_AREA[r.area], output: 'Columns: key, date, status, priority, amount … (9 columns)' });
  add('run_sql', 5, 'Cristal', 'Tool', 0.43, cut ? 0.86 : 0.6, {
    input: SQL_BY_AREA[r.area], output: sqlErr || cut ? '' : 'Returned ' + (r.id % 17 === 0 ? 0 : 5) + ' rows in ' + (r.wait * 0.17).toFixed(1) + ' s',
    status: sqlErr || cut ? 'ERROR' : 'OK', error: sqlErr || (cut ? 'Query still running at timeout' : ''),
  });
  if (sqlErr || cut) return done();
  add('agent', 4, 'Cristal', 'Chain', 0.61, 0.83);
  add('call_model', 5, 'Cristal', 'Chain', 0.61, 0.83);
  add('ChatDatabricks', 6, 'Cristal', 'LLM', 0.61, 0.83, { model: 'Claude Sonnet (Databricks)', tokensIn: Math.round(tk * 0.38), tokensOut: Math.round(tk * 0.12), cost: r.cost * 0.6, input: 'Query results + "' + r.q + '"', output: ans });
  add('Compose response', 1, 'Copilot', 'LLM', 0.87, 1, { model: 'Copilot (GPT-4o)', input: 'Cristal answer', output: ans });
  return done();
}

/** The deepest failed step, or the cause when no step failed. */
export const failedStepOf = (r: Turn) => {
  const e = spansOf(r).filter(x => x.status !== 'OK' && x.depth > 0).sort((a, b) => b.depth - a.depth)[0];
  return e ? { step: e.name, message: e.error } : { step: '—', message: r.err };
};

/** Error message with names and numbers blanked out, so the same error groups together. */
export const errorSignature = (m: string) => m.replace(/'[^']*'/g, "'…'").replace(/\b\d{4,}\b|\d+\.\d+/g, 'N');

/** Where the wait went: Copilot (planning + reply), handoff, Cristal (model + tools), other agents. Seconds. */
export function timeSplit(r: Turn) {
  const sp = spansOf(r), get = (n: string) => sp.find(x => x.name === n), sec = (x?: Span) => (x ? x.durationMs / 1000 : 0);
  const tool = sp.find(x => x.name.startsWith('execute_tool')), pred = get('predict');
  const llm = sp.filter(x => x.name === 'ChatDatabricks').reduce((a, x) => a + x.durationMs, 0) / 1000, tools = sec(get('tools'));
  const cristalModel = llm + (pred ? Math.max(0, sec(pred) - llm - tools) : 0);
  return {
    copilot: sec(get('Copilot orchestration')) + sec(get('Compose response')),
    handoff: tool && r.type === 'C' ? Math.max(0, sec(tool) - sec(pred)) : 0,
    cristal: cristalModel + tools,
    other: tool && r.type === 'G' ? sec(tool) : 0,
  };
}

/** Longest real step (not wrappers). */
export const slowestStepOf = (r: Turn) =>
  spansOf(r).filter(x => x.depth > 0 && x.kind !== 'Chain' && x.kind !== 'Agent' && x.kind !== 'Missing' && x.name !== 'execute_tool · Cristal' && x.name !== 'tools')
    .sort((a, b) => b.durationMs - a.durationMs)[0];
