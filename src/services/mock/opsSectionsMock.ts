/** Sample answers for the Operations sections after Issues. Mirrors the wireframe. Delete once the backend is live. */
import { dayFromIso, dayLabel, dayLabelLong, isoOf, weekdayMon } from '@/lib/dates';
import { avg, fmtSec, fmtWhen } from '@/lib/format';
import {
  ERR, ERR_SHORT,
  type BreakdownItem, type ConsumptionSection, type DashboardQuery, type DataFreshnessSection, type EarlyWarningsSection,
  type FailureCause, type FailuresSection, type Granularity, type HeatmapRows, type Metric, type PerformanceSection,
  type QualityChecksSection, type ReleasesSection, type SqlHealthSection, type TelemetrySection, type Turn, type UsageSection,
} from '@/models';
import { breakdown, buckets, metric, series, share, windows, type Win } from './helpers';
import { isoAtMinutes, minutesOf } from './incidents';
import { COST, copilotCost, copilotCredits, cristalCost, isDenied, isFail, reasonOf, spendOf, trustOf } from './rules';
import { SAMPLE_CATALOG, SAMPLE_FIRST_DAY, SAMPLE_LAST_DAY, SAMPLE_RELEASES, sampleTurns } from './sampleData';
import { selectTurns } from './select';
import { TABLE_BY_AREA, failedStepOf, noTrace, spansOf, timeSplit } from './spans';

// ---------- helpers ----------

/** Value at quantile q (0–1) using the nearest rank, as the wireframe does. */
const pctl = (a: number[], q: number) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.round(q * (s.length - 1)))]; };
const recovered = (r: Turn) => r.type === 'C' && r.ok && r.id % 11 === 0;
const throttled = (r: Turn) => r.type === 'C' && r.ok && r.id % 29 === 0;
const noRows = (r: Turn) => r.type === 'C' && r.ok && r.id % 17 === 0;
const company = (rows: Turn[]) => rows.filter(r => r.type === 'C');
const note = (m: Metric, text: string): Metric => ({ ...m, note: text });
const text = (key: string, value: string, noteText?: string, extra: Partial<Metric> = {}): Metric =>
  ({ key, unit: 'text', better: 'none', value: null, previous: null, scalable: false, text: value, note: noteText, ...extra });

const cristalPromptSizes = (r: Turn) => spansOf(r).filter(x => x.kind === 'LLM' && x.source === 'Cristal').map(x => x.tokensIn);
const promptPerAnswer = (r: Turn) => cristalPromptSizes(r).reduce((a, b) => a + b, 0);
const REVIEW = ['Waiting for review', 'In review', 'Reviewed – fixed'];

// ---------- early warnings ----------

export function opsEarlyWarnings(q: DashboardQuery, g: Granularity): EarlyWarningsSection {
  const { cur, prev } = windows(q);
  const okC = (rows: Turn[]) => rows.filter(r => r.type === 'C' && r.ok);
  const calls = okC(cur.rows).flatMap(cristalPromptSizes);
  const hourLoad: Record<string, number> = {};
  cur.rows.forEach(r => { const k = r.day + ':' + r.time.slice(0, 2); hourLoad[k] = (hourLoad[k] ?? 0) + 1; });
  const peak = Math.max(0, ...Object.values(hourLoad)), peakKey = Object.keys(hourLoad).find(k => hourLoad[k] === peak);
  const peakWhen = peakKey ? fmtWhen(isoAtMinutes(Number(peakKey.split(':')[0]) * 1440 + Number(peakKey.split(':')[1]) * 60)) : '';
  const concurrency = (() => {
    const ev: [number, number][] = [];
    cur.rows.forEach(r => { ev.push([minutesOf(r) * 60, 1]); ev.push([minutesOf(r) * 60 + r.wait, -1]); });
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let c = 0, mx = 0; ev.forEach(e => { c += e[1]; mx = Math.max(mx, c); }); return mx;
  })();
  const perAnswer = (rows: Turn[]) => { const o = okC(rows); return o.length ? avg(o.map(promptPerAnswer)) : null; };

  return {
    metrics: [
      metric('tokensPerAnswer', 'tokens', 'none', perAnswer(cur.rows), prev && prev.rows.length ? perAnswer(prev.rows) : null),
      note(metric('tokensPerCall', 'tokens', 'none', calls.length ? avg(calls) : null, null), 'Average single prompt'),
      text('largestPrompt', Math.max(0, ...calls).toLocaleString('en-GB') + ' tokens', 'Watch against the model’s limit'),
      text('busiestHourLoad', peak + ' questions', peakWhen),
      note(metric('maxConcurrent', 'count', 'none', concurrency, null), 'Questions being answered at once'),
      note(metric('throttled', 'count', 'down', cur.rows.filter(throttled).length, null), 'Model endpoint said “too many requests”'),
    ],
    promptSize: series(cur, g, rows => {
      const o = okC(rows), c = o.flatMap(cristalPromptSizes);
      return { perAnswer: o.length ? Math.round(avg(o.map(promptPerAnswer))) : null, perCall: c.length ? Math.round(avg(c)) : null };
    }),
    peakLoad: series(cur, g, rows => {
      const m: Record<string, number> = {};
      rows.forEach(r => { const k = r.day + ':' + r.time.slice(0, 2); m[k] = (m[k] ?? 0) + 1; });
      return { busiestHour: Math.max(0, ...Object.values(m)), throttled: rows.filter(throttled).length };
    }),
  };
}

// ---------- performance ----------

export function opsPerformance(q: DashboardQuery, g: Granularity): PerformanceSection {
  const { cur } = windows(q);
  const f = cur.rows, waits = f.map(r => r.wait), total = waits.reduce((a, b) => a + b, 0) || 1;
  const split = new Map(f.map(r => [r.id, timeSplit(r)]));
  const sum = (rows: Turn[], k: 'copilot' | 'handoff' | 'cristal' | 'other') => rows.reduce((a, r) => a + split.get(r.id)![k], 0);
  const steps: Record<string, number[]> = {};
  f.forEach(r => spansOf(r).forEach(x => {
    if (x.depth === 0 || x.kind === 'Chain' || x.kind === 'Agent' || x.kind === 'Missing' || x.name === 'execute_tool · Cristal' || x.name === 'tools') return;
    (steps[x.name] ??= []).push(x.durationMs / 1000);
  }));

  return {
    metrics: [
      note(metric('medianWait', 'seconds', 'down', pctl(waits, 0.5), null), 'Half of answers are faster'),
      note(metric('p95Wait', 'seconds', 'down', pctl(waits, 0.95), null), '1 in 20 answers is slower'),
      note(metric('copilotTimeShare', 'pct', 'none', (sum(f, 'copilot') + sum(f, 'other')) / total, null), 'Orchestration, other agents, final reply'),
      note(metric('cristalTimeShare', 'pct', 'none', sum(f, 'cristal') / total, null), 'AI model and data tools'),
      note(metric('handoffTimeShare', 'pct', 'none', sum(f, 'handoff') / total, null), 'Handoff to Cristal and back: the rest of the wait'),
      text('handoff', fmtSec(avg(company(f).map(r => split.get(r.id)!.handoff))), 'Copilot to Cristal and back'),
    ],
    timeSplit: series(cur, g, rows => (rows.length
      ? { copilot: sum(rows, 'copilot') / rows.length, handoff: sum(rows, 'handoff') / rows.length, cristal: sum(rows, 'cristal') / rows.length, other: sum(rows, 'other') / rows.length }
      : { copilot: null, handoff: null, cristal: null, other: null })),
    waits: series(cur, g, rows => (rows.length >= 3
      ? { median: pctl(rows.map(r => r.wait), 0.5), p95: pctl(rows.map(r => r.wait), 0.95) } : { median: null, p95: null })),
    slowestSteps: Object.entries(steps).map(([label, v]) => ({ label, value: avg(v) })).sort((a, b) => b.value - a.value),
  };
}

// ---------- failures ----------

const CAUSE_ORDER: FailureCause[] = [ERR.CRISTAL, ERR.DOWN, ERR.TIMEOUT, ERR.COPILOT, ERR.TRACE, ERR.DENIED];

export function opsFailures(q: DashboardQuery, g: Granularity): FailuresSection {
  const { cur } = windows(q);
  const f = cur.rows, failed = f.filter(isFail), denied = f.filter(isDenied).length;
  const where: Record<string, number> = {};
  f.filter(r => !r.ok).forEach(r => { const k = failedStepOf(r).step; where[k === '—' ? 'Unknown' : k] = (where[k === '—' ? 'Unknown' : k] ?? 0) + 1; });

  return {
    metrics: [
      note(metric('failureRate', 'pct', 'down', share(failed.length, f.length - denied), null), failed.length + ' failed questions'),
      note(metric('cristalFailuresOps', 'count', 'down', failed.filter(r => r.type === 'C' && ([ERR.CRISTAL, ERR.DOWN, ERR.TIMEOUT] as string[]).includes(r.err)).length, null), 'Data step, service down or timed out'),
      note(metric('copilotFailures', 'count', 'down', failed.filter(r => r.err === ERR.COPILOT).length, null), 'Before reaching Cristal'),
      note(metric('accessDeniedOps', 'count', 'down', denied, null), 'Blocked requests for restricted data'),
      note(metric('fixedOnRetry', 'count', 'down', f.filter(recovered).length, null), 'A step failed, then Cristal fixed it'),
      note(metric('missingTraces', 'count', 'down', f.filter(r => r.type === 'C' && noTrace(r)).length, null), 'Steps cannot be shown'),
    ],
    causeKeys: CAUSE_ORDER.map(c => ERR_SHORT[c]),
    byCause: series(cur, g, rows => Object.fromEntries(CAUSE_ORDER.map(c => [ERR_SHORT[c], rows.filter(r => r.err === c).length]))),
    whereItBroke: breakdown(where),
  };
}

// ---------- SQL health ----------

const SQL_NAMES: Record<string, string> = {
  UNRESOLVED_COLUMN: 'Column not found', TABLE_OR_VIEW_NOT_FOUND: 'Table not found', PARSE_SYNTAX_ERROR: 'Syntax error',
  PERMISSION_DENIED: 'No permission', TIMEOUT: 'Timed out', OTHER: 'Other',
};
const sqlCode = (m: string) => /^\[([A-Z_]+)\]/.exec(m)?.[1] ?? (/PERMISSION_DENIED/.test(m) ? 'PERMISSION_DENIED' : /running at timeout/.test(m) ? 'TIMEOUT' : 'OTHER');

export function opsSqlHealth(q: DashboardQuery): SqlHealthSection {
  const { cur } = windows(q);
  const sqlOf = (r: Turn) => spansOf(r).find(x => x.name === 'run_sql');
  const rows = company(cur.rows).filter(r => !!sqlOf(r));
  const errs = rows.filter(r => sqlOf(r)!.status !== 'OK');
  const why: Record<string, number> = {};
  errs.forEach(r => { const k = SQL_NAMES[sqlCode(sqlOf(r)!.error)] ?? 'Other'; why[k] = (why[k] ?? 0) + 1; });

  return {
    metrics: [
      note(metric('rightFirstTime', 'pct', 'up', share(rows.filter(r => sqlOf(r)!.status === 'OK' && !recovered(r)).length, rows.length), null), 'No error and no retry'),
      note(metric('sqlFailed', 'count', 'down', errs.length, null), 'Even after retrying'),
      note(metric('sqlFixedOnRetry', 'count', 'down', rows.filter(recovered).length, null), 'Failed once, then corrected'),
      note(metric('noRows', 'count', 'down', rows.filter(noRows).length, null), 'Answer may say “no data”'),
      note(metric('slowQueries', 'count', 'down', rows.filter(r => sqlOf(r)!.durationMs > 10_000).length, null), 'Average ' + fmtSec(avg(rows.map(r => sqlOf(r)!.durationMs / 1000)))),
    ],
    whyQueriesFail: breakdown(why),
  };
}

// ---------- quality checks and review ----------

const RUNS: [number, number, number, number][] = [[20, 88, 9, 3], [21, 89, 8, 3], [22, 90, 7, 3], [23, 90, 8, 2], [24, 91, 7, 2], [25, 93, 5, 2], [26, 92, 6, 2]];

export function opsQualityChecks(q: DashboardQuery): QualityChecksSection {
  const { cur } = windows(q);
  const flagged = cur.rows.filter(r => reasonOf(r));
  const runDay = (d: number) => SAMPLE_LAST_DAY - 26 + d;

  return {
    metrics: [
      text('latestCheck', '92 / 100', 'Test questions passed · ' + dayLabel(SAMPLE_LAST_DAY) + ', 02:00'),
      note(metric('gotWorse', 'count', 'down', 1, null), 'Since last run: passed last time, failed now'),
      note(metric('needsReview', 'count', 'down', flagged.length, null), 'Below 70% on a check, or thumbs-down'),
      note(metric('reviewed', 'count', 'up', flagged.filter(r => r.id % 3 === 2).length, null), 'Of the answers needing review'),
      note(metric('reviewerAgreement', 'pct', 'up', null, null, { badge: 'Needs human reviews' }), 'How often reviewers agree with the automatic score'),
    ],
    nightlyRuns: { granularity: 'day', points: RUNS.map(([d, passed, failed, review]) => ({ from: isoOf(runDay(d)), to: isoOf(runDay(d)), n: passed + failed + review, values: { passed, failedOrReview: failed + review } })) },
    reviewProgress: REVIEW.map(label => ({ label, value: flagged.filter(r => REVIEW[r.id % 3] === label).length })),
  };
}

// ---------- consumption and cost ----------

export function opsConsumption(q: DashboardQuery, g: Granularity): ConsumptionSection {
  const { cur } = windows(q);
  const f = cur.rows, okc = f.filter(r => r.type === 'C' && r.ok);
  const count = (r: Turn, src: 'Copilot' | 'Cristal', kind: 'LLM' | 'Tool', minDepth = 0) => spansOf(r).filter(x => x.source === src && x.kind === kind && x.depth > minDepth).length;
  const spend = spendOf(f, cur.days);
  const wasteFail = f.filter(isFail).reduce((a, r) => a + cristalCost(r) + copilotCost(r), 0);
  const wasteRetry = f.filter(recovered).reduce((a, r) => a + cristalCost(r) * 0.4, 0) + f.filter(throttled).reduce((a, r) => a + cristalCost(r) * 0.2, 0);
  const waste = wasteFail + wasteRetry;
  const pctOf = Math.round((waste / Math.max(1e-9, spend)) * 100) + '%';

  return {
    metrics: [
      note(metric('copilotModelCalls', 'decimal', 'none', avg(f.map(r => count(r, 'Copilot', 'LLM'))), null), 'Planning and final reply'),
      text('copilotToolCalls', avg(f.map(r => count(r, 'Copilot', 'Tool'))).toFixed(2), 'Cristal, Work IQ, PowerPoint, Word'),
      note(metric('copilotCredits', 'count', 'none', Math.round(f.reduce((a, r) => a + copilotCredits(r), 0)), null), '$' + (f.reduce((a, r) => a + copilotCost(r), 0)).toFixed(2) + ' at $' + COST.usdPerCredit + ' a credit'),
      note(metric('cristalModelCalls', 'decimal', 'none', avg(okc.map(r => count(r, 'Cristal', 'LLM'))), null), 'Inside Cristal'),
      note(metric('cristalToolCalls', 'decimal', 'none', avg(okc.map(r => count(r, 'Cristal', 'Tool', 4))), null), 'Table lookups and SQL runs'),
      note(metric('cristalTokens', 'tokens', 'none', avg(okc.map(r => r.steps * 1150)), null), 'Input and output'),
      note(metric('costPerQuestionOps', 'usd', 'down', share(spend, f.length), null), 'Copilot and Cristal together'),
      note(metric('wastedSpendOps', 'usd', 'down', waste, null), pctOf + ' of all spend'),
      note(metric('endpointPerDay', 'usd', 'none', COST.hostPerDay, null), 'Fixed, whether used or not'),
    ],
    wastedSpend: [{ label: 'Failed questions', value: wasteFail }, { label: 'Retries after errors', value: wasteRetry }],
    wastedNote: `$${waste.toFixed(2)} in total, ${pctOf} of all spend`,
    costSplit: series(cur, g, (rows, b) => ({
      copilot: rows.reduce((a, r) => a + copilotCost(r), 0),
      cristal: rows.reduce((a, r) => a + cristalCost(r), 0) + COST.hostPerDay * (b.to - b.from + 1),
    })),
  };
}

// ---------- usage patterns ----------

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function opsUsage(q: DashboardQuery, rowsBy: HeatmapRows): UsageSection {
  const { cur } = windows(q);
  const f = cur.rows;
  const keys = rowsBy === 'date' ? Array.from({ length: cur.days }, (_, i) => cur.from + i) : DAYS.map((_, i) => i);
  const rowOf = (r: Turn) => (rowsBy === 'date' ? r.day : weekdayMon(r.day));
  const grid = keys.map(() => Array.from({ length: 24 }, () => 0));
  f.forEach(r => { const i = keys.indexOf(rowOf(r)); if (i >= 0) grid[i][Number(r.time.slice(0, 2))]++; });
  const hourTot = Array.from({ length: 24 }, (_, h) => grid.reduce((a, row) => a + row[h], 0));
  const dayTot = DAYS.map((_, i) => f.filter(r => weekdayMon(r.day) === i).length);
  const off = f.filter(r => { const h = Number(r.time.slice(0, 2)); return h < 8 || h >= 18; }).length;
  const areas = breakdown(company(f).reduce<Record<string, number>>((m, r) => ((m[r.area] = (m[r.area] ?? 0) + 1), m), {}))
    .map<BreakdownItem>(a => ({ ...a, detail: 'Table: ' + TABLE_BY_AREA[a.label] }));

  return {
    metrics: [
      text('busiestHour', String(hourTot.indexOf(Math.max(...hourTot))).padStart(2, '0') + ':00', 'Most questions start then'),
      text('busiestWeekday', DAYS[dayTot.indexOf(Math.max(...dayTot))], 'Across the selected dates'),
      note(metric('outsideHours', 'pct', 'none', share(off, f.length), null), off + ' questions'),
      note(metric('teamsShare', 'pct', 'none', share(f.filter(r => r.channel === 'Teams').length, f.length), null), 'The rest in Copilot on the web'),
      note(metric('tablesUsed', 'count', 'none', new Set(company(f).map(r => TABLE_BY_AREA[r.area])).size, null), 'Different tables queried'),
    ],
    heatmap: {
      rows: rowsBy, weeks: Math.ceil(cur.days / 7), max: Math.max(1, ...grid.map(r => Math.max(...r))),
      rowsData: keys.map((k, i) => ({ label: rowsBy === 'date' ? dayLabelLong(k) : DAYS[k], cells: grid[i] })),
    },
    dataAreas: areas,
  };
}

// ---------- source data freshness ----------

export function opsDataFreshness(q: DashboardQuery): DataFreshnessSection {
  const { cur } = windows(q);
  const used: Record<string, number> = {};
  company(cur.rows).forEach(r => { const t = TABLE_BY_AREA[r.area]; used[t] = (used[t] ?? 0) + 1; });
  const tables = SAMPLE_CATALOG.map(c => ({ name: c.name, hoursSinceRefresh: c.hoursSinceRefresh, stale: c.hoursSinceRefresh > 24, questions: used[c.name] ?? 0 }))
    .sort((a, b) => b.hoursSinceRefresh - a.hoursSinceRefresh);
  const staleUsed = tables.filter(t => t.stale && t.questions);

  return {
    metrics: [
      note(metric('tablesAvailable', 'count', 'none', tables.length, null), Object.keys(used).length + ' used in this period'),
      note(metric('staleTables', 'count', 'down', tables.filter(t => t.stale).length, null), 'Of ' + tables.length + ' tables'),
      note(metric('staleTablesUsed', 'count', 'down', staleUsed.length, null), 'Used by at least one answer'),
      note(metric('answersOnStale', 'count', 'down', staleUsed.reduce((a, t) => a + t.questions, 0), null), 'May show out-of-date figures'),
    ],
    tables,
  };
}

// ---------- telemetry health ----------

export function opsTelemetry(q: DashboardQuery, g: Granularity): TelemetrySection {
  const { cur } = windows(q);
  const f = cur.rows, comp = company(f), linked = comp.filter(r => !noTrace(r)).length;
  const scored = comp.filter(r => r.corr != null), rated = f.filter(r => r.happy != null);
  const all = sampleTurns();
  const MB_DELTA = 0.9, MB_AI = 0.4, BASE_GB = 1.8;
  const gbAt = (d: number) => BASE_GB + all.filter(r => r.day <= d).length * MB_DELTA / 1024;
  const perDay = all.filter(r => r.day > SAMPLE_LAST_DAY - 7).length / 7;
  const nowGB = gbAt(SAMPLE_LAST_DAY), aiGB = all.filter(r => r.day > SAMPLE_LAST_DAY - 30).length * MB_AI / 1024;
  const allWin: Win = { rows: all.filter(r => r.day >= cur.from && r.day <= cur.to), from: cur.from, to: cur.to, days: cur.days };

  return {
    metrics: [
      text('lastDataReceived', '12 min ago', 'Expected every 15 minutes'),
      note(metric('tracesLinked', 'pct', 'up', share(linked, comp.length), null), `${linked} of ${comp.length} Copilot calls to Cristal`),
      note(metric('notLinked', 'count', 'down', comp.length - linked, null), 'Copilot called Cristal, no trace found'),
      note(metric('feedbackJoined', 'pct', 'up', share(rated.length, f.length), null), 'Thumbs up or down'),
      note(metric('qualityJoined', 'pct', 'up', share(scored.length, comp.length), null), 'Of answers using Cristal'),
      text('storageUsed', nowGB.toFixed(2) + ' GB', 'Unified and MLflow trace tables', { badge: 'Needs table size from Unity Catalog' }),
      text('storagePerDay', (perDay * MB_DELTA).toFixed(0) + ' MB', `Last 7 days, plus ${(perDay * MB_AI).toFixed(0)} MB in App Insights`),
      note(metric('telemetryCost', 'usd', 'none', nowGB * 0.023 + aiGB * 2.3, null), 'Storage plus App Insights data'),
    ],
    linking: series({ ...cur, rows: comp }, g, rows => ({ linked: rows.length ? (rows.filter(r => !noTrace(r)).length / rows.length) * 100 : null })),
    linkingTarget: 98,
    storage: { granularity: g, points: buckets(allWin.rows, cur.from, cur.to, g).map(b => ({ from: isoOf(b.from), to: isoOf(b.to), n: b.rows.length, values: { gb: Math.round(gbAt(b.to) * 1000) / 1000 } })) },
  };
}

// ---------- release history ----------

export function opsReleases(q: DashboardQuery): ReleasesSection {
  const list = SAMPLE_RELEASES.slice().sort((a, b) => b.liveFrom.localeCompare(a.liveFrom));
  return {
    rows: list.map(rl => {
      const same = SAMPLE_RELEASES.filter(x => x.agent === rl.agent).sort((a, b) => a.liveFrom.localeCompare(b.liveFrom));
      const next = same[same.findIndex(x => x.ver === rl.ver) + 1];
      const from = Math.max(SAMPLE_FIRST_DAY, dayFromIso(rl.liveFrom)!), to = next ? dayFromIso(next.liveFrom)! - 1 : SAMPLE_LAST_DAY;
      const rows = selectTurns(q, isoOf(from), isoOf(to));
      const d = rows.filter(isDenied).length, scored = rows.filter(r => r.type === 'C' && r.corr != null);
      return {
        agent: rl.agent, ver: rl.ver, liveFrom: isoOf(from), liveTo: isoOf(to), note: rl.note, questions: rows.length,
        answeredShare: share(rows.length - d - rows.filter(isFail).length, rows.length - d),
        avgWait: rows.length ? avg(rows.map(r => r.wait)) : null,
        trustScore: scored.length ? avg(scored.map(trustOf)) : null,
        costPerQuestion: share(spendOf(rows, to - from + 1), rows.length),
      };
    }),
  };
}
