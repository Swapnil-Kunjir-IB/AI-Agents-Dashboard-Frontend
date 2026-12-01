/** Sample-data version of GET /operations/summary: the left column of the Operations page. */
import { dayFromIso, dayLabel } from '@/lib/dates';
import { fmtPct, fmtWait } from '@/lib/format';
import type { DashboardQuery, Metric, OpsAreaStatus, OpsAreaSummary, OpsSummary } from '@/models';
import { windows } from './helpers';
import { issueCounts } from './operationsMock';
import {
  opsConsumption, opsDataFreshness, opsEarlyWarnings, opsFailures, opsPerformance, opsQualityChecks, opsSqlHealth, opsTelemetry, opsUsage,
} from './opsSectionsMock';
import { isFail, reasonOf } from './rules';
import { SAMPLE_RELEASES } from './sampleData';

const pick = (ms: Metric[], key: string) => ms.find(m => m.key === key);
const num = (ms: Metric[], key: string) => pick(ms, key)?.value ?? null;
/** good / watch thresholds; higher is better unless `lower`. */
const grade = (v: number | null, good: number, watch: number, lower = false): OpsAreaStatus => {
  if (v == null) return 'none';
  const ok = lower ? v <= good : v >= good, meh = lower ? v <= watch : v >= watch;
  return ok ? 'on_track' : meh ? 'watch' : 'attention';
};

export function opsSummary(q: DashboardQuery): OpsSummary {
  const { cur } = windows(q);
  const ic = issueCounts(q).counts;
  const warn = opsEarlyWarnings(q, 'day').metrics, perf = opsPerformance(q, 'day').metrics, fail = opsFailures(q, 'day').metrics;
  const sql = opsSqlHealth(q).metrics, qual = opsQualityChecks(q).metrics, cons = opsConsumption(q, 'day').metrics;
  const use = opsUsage(q, 'weekday').metrics, fresh = opsDataFreshness(q).metrics, tel = opsTelemetry(q, 'day').metrics;

  const thr = num(warn, 'throttled') ?? 0, p95 = num(perf, 'p95Wait'), rate = num(fail, 'failureRate');
  const failedN = cur.rows.filter(isFail).length;
  const cpq = num(cons, 'costPerQuestionOps'), waste = num(cons, 'wastedSpendOps') ?? 0;
  const wasteShare = cpq && cur.rows.length ? waste / (cpq * cur.rows.length) : 0;
  const stale = num(fresh, 'staleTablesUsed') ?? 0, linked = num(tel, 'tracesLinked');
  const latest = SAMPLE_RELEASES.slice().sort((a, b) => b.liveFrom.localeCompare(a.liveFrom))[0];
  const check = pick(qual, 'latestCheck');

  const areas: OpsAreaSummary[] = [
    { id: 'issues', value: ic.disruptions + ic.recurringErrors, unit: 'count',
      status: ic.disruptions ? 'attention' : ic.recurringErrors ? 'watch' : 'on_track', detail: `${ic.disruptions} disruptions · ${ic.recurringErrors} errors` },
    { id: 'early-warnings', value: num(warn, 'tokensPerAnswer'), unit: 'tokens', status: thr ? 'watch' : 'on_track', detail: `tokens per answer · ${thr} throttled` },
    { id: 'performance', value: num(perf, 'medianWait'), unit: 'seconds', status: grade(p95, 60, 90, true), detail: 'median · 95th pct ' + (p95 == null ? '—' : fmtWait(p95)) },
    { id: 'failures', value: rate, unit: 'pct', status: grade(rate, 0.02, 0.1, true), detail: `failure rate · ${failedN} failed` },
    { id: 'sql-health', value: num(sql, 'rightFirstTime'), unit: 'pct', status: grade(num(sql, 'rightFirstTime'), 0.95, 0.85), detail: 'right first time' },
    { id: 'quality-checks', value: null, unit: 'text', text: check?.text ?? '—', status: 'on_track', detail: 'test questions passed' },
    { id: 'consumption', value: cpq, unit: 'usd', status: grade(wasteShare, 0.05, 0.1, true), detail: `per question · ${fmtPct(wasteShare)} wasted` },
    { id: 'usage', value: null, unit: 'text', text: pick(use, 'busiestHour')?.text ?? '—', status: 'none',
      statusText: 'Busiest weekday ' + (pick(use, 'busiestWeekday')?.text ?? '—').slice(0, 3), detail: 'busiest hour' },
    { id: 'data-freshness', value: stale, unit: 'count', status: stale ? 'watch' : 'on_track', detail: 'stale tables in use' },
    { id: 'telemetry', value: linked, unit: 'pct', status: grade(linked, 0.98, 0.9), detail: 'traces linked · target 98%' },
    { id: 'releases', value: SAMPLE_RELEASES.length, unit: 'count', status: 'none', statusText: `Latest: ${latest.agent} ${latest.ver}`,
      detail: dayLabel(dayFromIso(latest.liveFrom)!) },
  ];

  return { questions: cur.rows.length, failed: failedN, waitingReview: cur.rows.filter(r => reasonOf(r)).length, areas };
}
