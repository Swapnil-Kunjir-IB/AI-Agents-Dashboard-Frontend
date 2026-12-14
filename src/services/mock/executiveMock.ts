/**
 * Sample answers for the Executive summary endpoints, computed the way the backend will compute them
 * from the summary tables. Mirrors the wireframe so numbers match. Delete once the backend is live.
 */
import { isoOf } from '@/lib/dates';
import { avg } from '@/lib/format';
import {
  ERR, THRESHOLDS,
  type AdoptionParams, type AdoptionSection, type CostParams, type CostSection, type DashboardQuery,
  type ExecSummary, type ExperienceParams, type ExperienceSection, type GlanceStatus, type Granularity,
  type QualitySection, type ReliabilityParams, type ReliabilitySection, type Turn,
} from '@/models';
import { COST, copilotCost, cristalCost, isDenied, isFail, reasonOf, spendOf, toolOf, trustOf } from './rules';
import { both, breakdown, metric, series, share, windows, type Win } from './helpers';
import { sampleTurns } from './sampleData';
import { selectTurns } from './select';

// ---------- shared measures ----------

const FIRST_DAY: Record<string, number> = {};
sampleTurns().forEach(r => { if (FIRST_DAY[r.person] == null || r.day < FIRST_DAY[r.person]) FIRST_DAY[r.person] = r.day; });

const people = (rows: Turn[]) => new Set(rows.map(r => r.person));
const scoredOf = (rows: Turn[]) => rows.filter(r => r.type === 'C' && r.corr != null);
const ratedOf = (rows: Turn[]) => rows.filter(r => r.happy != null);
const successShare = (rows: Turn[]) => { const d = rows.filter(isDenied).length; return share(rows.length - d - rows.filter(isFail).length, rows.length - d); };
const recovered = (r: Turn) => r.type === 'C' && r.ok && r.id % 11 === 0;

/** DAU: average people per day across the window. */
function dauOf(w: Win) {
  const days: Record<number, Set<string>> = {};
  w.rows.forEach(r => (days[r.day] ??= new Set()).add(r.person));
  return w.days ? Object.values(days).reduce((x, s) => x + s.size, 0) / w.days : null;
}
/** MAU: people in the 30 days up to the window's last day. */
const mauOf = (q: DashboardQuery, w: Win) => people(selectTurns(q, isoOf(w.to - 29), isoOf(w.to))).size;
const stickinessOf = (q: DashboardQuery, w: Win) => { const d = dauOf(w); return d == null ? null : share(d, mauOf(q, w)); };
const newUsersOf = (w: Win) => Array.from(people(w.rows)).filter(x => FIRST_DAY[x] >= w.from && FIRST_DAY[x] <= w.to).length;

function endedAfterProblem(rows: Turn[]) {
  const last: Record<string, { k: number; r: Turn }> = {};
  rows.forEach(r => { const k = r.day * 10000 + Number(r.time.replace(':', '')); if (!last[r.conv] || k >= last[r.conv].k) last[r.conv] = { k, r }; });
  return Object.values(last).filter(x => isFail(x.r) || x.r.wait > 90).length;
}

// ---------- endpoints ----------

export function execSummary(q: DashboardQuery): ExecSummary {
  const { cur, prev } = windows(q);
  const f = cur.rows, scored = scoredOf(f);
  const st = (good: boolean, watch: boolean): GlanceStatus => (good ? 'on_track' : watch ? 'watch' : 'attention');
  const ts = scored.length ? avg(scored.map(trustOf)) : null;
  const minCheck = scored.length ? Math.min(avg(scored.map(r => r.corr!)), avg(scored.map(r => r.comp!)), avg(scored.map(r => r.grnd!))) : 1;
  const avgWait = f.length ? avg(f.map(r => r.wait)) : 0;
  const succ = successShare(f) ?? 0;
  const users = mauOf(q, cur), prevUsers = prev && prev.rows.length ? mauOf(q, prev) : null;
  const slow = THRESHOLDS.slowSeconds, failedRows = f.filter(isFail);
  const causes: Record<string, number> = {}; failedRows.forEach(r => { causes[r.err] = (causes[r.err] ?? 0) + 1; });
  const spendW = (w: Win) => spendOf(w.rows, w.days);
  const prevScored = prev ? scoredOf(prev.rows) : [];

  return {
    tiles: [
      { section: 'adoption', unit: 'count', value: users, previous: prevUsers, target: null, status: prevUsers == null || users >= prevUsers ? 'growing' : 'slowing' },
      { section: 'quality', unit: 'pct', value: ts, previous: prevScored.length ? avg(prevScored.map(trustOf)) : null, target: 0.85,
        status: ts != null && minCheck < 0.75 && ts >= 0.75 ? 'watch' : st((ts ?? 0) >= 0.85, (ts ?? 0) >= 0.75) },
      { section: 'experience', unit: 'seconds', value: avgWait, previous: prev?.rows.length ? avg(prev.rows.map(r => r.wait)) : null, target: 45, status: st(avgWait <= 45, avgWait <= 60) },
      { section: 'reliability', unit: 'pct', value: succ, previous: prev ? successShare(prev.rows) : null, target: 0.98, status: st(succ >= 0.98, succ >= 0.9) },
      { section: 'cost', unit: 'usd', value: spendOf(f, cur.days), previous: prev ? spendOf(prev.rows, prev.days) : null, target: null, status: 'none' },
    ],
    headline: { answered: f.filter(r => r.ok).length, questions: f.length, people: people(f).size, usedCompanyData: f.filter(r => r.type === 'C').length, spend: spendOf(f, cur.days) },
    changes: [
      metric('newUsers', 'count', 'up', ...both(cur, prev, newUsersOf), { scalable: true }),
      metric('dau', 'decimal', 'up', ...both(cur, prev, dauOf)),
      metric('stickiness', 'pct', 'up', ...both(cur, prev, w => stickinessOf(q, w))),
      metric('questions', 'count', 'up', ...both(cur, prev, w => w.rows.length), { scalable: true }),
      metric('conversations', 'count', 'up', ...both(cur, prev, w => new Set(w.rows.map(r => r.conv)).size), { scalable: true }),
      metric('slowShare', 'pct', 'down', ...both(cur, prev, w => share(w.rows.filter(r => r.wait > slow).length, w.rows.length))),
      metric('failed', 'count', 'down', ...both(cur, prev, w => w.rows.filter(isFail).length), { scalable: true }),
      metric('endedAfterProblem', 'count', 'down', ...both(cur, prev, w => endedAfterProblem(w.rows)), { scalable: true }),
      metric('costPerQuestion', 'usd', 'down', ...both(cur, prev, w => share(spendW(w), w.rows.length))),
    ],
    problems: {
      failed: failedRows.length,
      counted: f.filter(r => !isDenied(r)).length,
      topCause: Object.entries(causes).sort((x, y) => y[1] - x[1])[0]?.[0] ?? null,
      slow: f.filter(r => r.wait > slow).length,
      slowSeconds: slow,
      denied: f.filter(isDenied).length,
      flagged: null,
    },
  };
}

export function execAdoption(q: DashboardQuery, p: AdoptionParams): AdoptionSection {
  const { cur, prev } = windows(q);
  const count = (rows: Turn[]) => (p.count === 'users' ? people(rows).size : p.count === 'questions' ? rows.length : new Set(rows.map(r => r.conv)).size);

  return {
    metrics: [
      metric('dau', 'decimal', 'up', ...both(cur, prev, dauOf)),
      metric('mau', 'count', 'up', ...both(cur, prev, w => mauOf(q, w))),
      metric('stickiness', 'pct', 'up', ...both(cur, prev, w => stickinessOf(q, w))),
      metric('newUsers', 'count', 'up', ...both(cur, prev, newUsersOf), { scalable: true }),
      metric('conversations', 'count', 'up', ...both(cur, prev, w => new Set(w.rows.map(r => r.conv)).size), { scalable: true }),
      metric('questions', 'count', 'up', ...both(cur, prev, w => w.rows.length), { scalable: true }),
      metric('companyDataShare', 'pct', 'none', ...both(cur, prev, w => share(w.rows.filter(r => r.type === 'C').length, w.rows.length))),
    ],
    useOverTime: series(cur, p.granularity, rows => ({ count: count(rows) })),
    tools: breakdown(cur.rows.reduce<Record<string, number>>((m, r) => ((m[toolOf(r)] = (m[toolOf(r)] ?? 0) + 1), m), {})),
    dataAreas: breakdown(cur.rows.filter(r => r.type === 'C').reduce<Record<string, number>>((m, r) => ((m[r.area] = (m[r.area] ?? 0) + 1), m), {})),
  };
}

export function execQuality(q: DashboardQuery): QualitySection {
  const { cur, prev } = windows(q);
  const sc = (w: Win, k: 'corr' | 'comp' | 'grnd') => { const s = scoredOf(w.rows); return s.length ? avg(s.map(r => r[k]!)) : null; };
  const g: Granularity = cur.days < 21 ? 'day' : 'week';
  const reasons: Record<string, number> = {};
  cur.rows.forEach(r => { const k = reasonOf(r); if (k) reasons[k] = (reasons[k] ?? 0) + 1; });
  const pct100 = (v: number | null) => (v == null ? null : Math.round(v * 1000) / 10);

  return {
    metrics: [
      metric('trustScore', 'pct', 'up', ...both(cur, prev, w => { const s = scoredOf(w.rows); return s.length ? avg(s.map(trustOf)) : null; })),
      metric('accuracy', 'pct', 'up', ...both(cur, prev, w => sc(w, 'corr'))),
      metric('groundedness', 'pct', 'up', ...both(cur, prev, w => sc(w, 'grnd'))),
      metric('completeness', 'pct', 'up', ...both(cur, prev, w => sc(w, 'comp'))),
      metric('checkedShare', 'pct', 'up', ...both(cur, prev, w => share(scoredOf(w.rows).length, w.rows.filter(r => r.type === 'C').length))),
      metric('thumbsDownRate', 'pct', 'down', ...both(cur, prev, w => { const r = ratedOf(w.rows); return share(r.filter(x => x.happy === 0).length, r.length); })),
    ],
    trend: series(cur, g, rows => {
      const s = scoredOf(rows);
      if (!s.length) return { trust: null, accuracy: null, groundedness: null, completeness: null };
      return { trust: pct100(avg(s.map(trustOf))), accuracy: pct100(avg(s.map(r => r.corr!))), groundedness: pct100(avg(s.map(r => r.grnd!))), completeness: pct100(avg(s.map(r => r.comp!))) };
    }),
    issues: breakdown(reasons),
    targets: { trust: 0.85, watchBelow: 0.75, issueThreshold: THRESHOLDS.quality },
    latestCheck: { lastRunAt: '2026-11-26T02:00:00Z', passed: 92, total: 100, gotWorse: 1, nextRunAt: '2026-11-27T02:00:00Z' },
  };
}

export function execExperience(q: DashboardQuery, p: ExperienceParams): ExperienceSection {
  const { cur, prev } = windows(q);
  const slow = THRESHOLDS.slowSeconds;
  const forType = (rows: Turn[]) => (p.questionType === 'all' ? rows : rows.filter(r => r.type === p.questionType));
  const bands: [string, number, number][] = [['Under 15 sec', 0, 15], ['15–30 sec', 15, 30], ['30–60 sec', 30, 60], ['1–1.5 min', 60, 90], ['Over 1.5 min', 90, 1e9]];

  return {
    metrics: [
      metric('avgWait', 'seconds', 'down', ...both(cur, prev, w => (w.rows.length ? avg(w.rows.map(r => r.wait)) : null))),
      metric('slowShare', 'pct', 'down', ...both(cur, prev, w => share(w.rows.filter(r => r.wait > slow).length, w.rows.length))),
      metric('positiveFeedback', 'pct', 'up', ...both(cur, prev, w => { const r = ratedOf(w.rows); return share(r.filter(x => x.happy === 1).length, r.length); })),
      metric('feedbackShare', 'pct', 'up', ...both(cur, prev, w => share(ratedOf(w.rows).length, w.rows.length))),
    ],
    waitTrend: series({ ...cur, rows: forType(cur.rows) }, p.granularity, rows => ({ avgWait: rows.length >= 3 ? Math.round(avg(rows.map(r => r.wait)) * 10) / 10 : null })),
    waitBands: bands.map(([label, lo, hi]) => ({ label, lo, hi, value: cur.rows.filter(r => r.wait >= lo && r.wait < hi).length })),
    slowSeconds: slow,
  };
}

export function execReliability(q: DashboardQuery, p: ReliabilityParams): ReliabilitySection {
  const { cur, prev } = windows(q);
  const failed = (w: Win) => w.rows.filter(isFail);
  const cristalFail = (w: Win) => failed(w).filter(r => r.type === 'C' && ([ERR.CRISTAL, ERR.DOWN, ERR.TIMEOUT] as string[]).includes(r.err)).length;

  return {
    metrics: [
      metric('answeredShare', 'pct', 'up', ...both(cur, prev, w => successShare(w.rows))),
      metric('failed', 'count', 'down', ...both(cur, prev, w => failed(w).length), { scalable: true, text: `${failed(cur).length} / ${cur.rows.filter(r => !isDenied(r)).length}` }),
      metric('endedAfterProblem', 'count', 'down', ...both(cur, prev, w => endedAfterProblem(w.rows)), { scalable: true }),
      metric('peopleAffected', 'count', 'down', ...both(cur, prev, w => people(failed(w)).size)),
      metric('accessDenied', 'count', 'down', ...both(cur, prev, w => w.rows.filter(isDenied).length), { scalable: true }),
      metric('cristalFailures', 'count', 'down', ...both(cur, prev, cristalFail), { scalable: true }),
    ],
    answeredVsFailed: series(cur, p.granularity, rows => ({ answered: rows.filter(r => !isFail(r)).length, failed: rows.filter(isFail).length })),
    causes: breakdown(failed(cur).reduce<Record<string, number>>((m, r) => ((m[r.err] = (m[r.err] ?? 0) + 1), m), {})),
  };
}

export function execCost(q: DashboardQuery, p: CostParams): CostSection {
  const { cur, prev } = windows(q);
  const spend = (w: Win) => spendOf(w.rows, w.days);
  const cristal = (w: Win) => w.rows.reduce((x, r) => x + cristalCost(r), 0) + COST.hostPerDay * w.days;
  const wasted = (w: Win) => w.rows.filter(isFail).reduce((x, r) => x + cristalCost(r) + copilotCost(r), 0) + w.rows.filter(recovered).reduce((x, r) => x + cristalCost(r) * 0.4, 0);
  const cp = cur.rows.reduce((x, r) => x + copilotCost(r), 0);
  const llm = cur.rows.reduce((x, r) => x + r.cost, 0), sql = cur.rows.filter(r => r.type === 'C').length * COST.sqlPerQuery, host = COST.hostPerDay * cur.days;
  const money = (v: number) => '$' + (v < 0.1 ? v.toFixed(3) : v.toFixed(2));

  return {
    metrics: [
      metric('costPerQuestion', 'usd', 'down', ...both(cur, prev, w => share(spend(w), w.rows.length))),
      metric('costPerUser', 'usd', 'none', ...both(cur, prev, w => share(spend(w), people(w.rows).size))),
      metric('cristalShare', 'pct', 'none', ...both(cur, prev, w => share(cristal(w), spend(w))), { text: (() => { const c = Math.round(100 * (share(cristal(cur), spend(cur)) ?? 0)); return `${c}% / ${100 - c}%`; })() }),
      metric('wastedSpend', 'usd', 'down', ...both(cur, prev, wasted), { note: 'Failed questions and retries' }),
      metric('periodSpend', 'usd', 'none', ...both(cur, prev, spend), { scalable: true }),
    ],
    costIncurred: series(cur, p.granularity, (rows, b) => ({ cost: Math.round(spendOf(rows, b.to - b.from + 1) * 10000) / 10000 })),
    byService: [
      { label: 'Copilot (Copilot Studio)', value: cp },
      { label: 'Cristal (Databricks)', value: llm + sql + host, detail: `AI model ${money(llm)} · hosted endpoint ${money(host)} · data queries ${money(sql)}` },
    ],
    costPerQuestion: series(cur, p.granularity, (rows, b) => ({ costPerQuestion: rows.length ? spendOf(rows, b.to - b.from + 1) / rows.length : null })),
  };
}

