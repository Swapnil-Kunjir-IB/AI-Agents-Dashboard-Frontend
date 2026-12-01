/** Sample answers for Operations › Issues, computed the way the backend will. Delete once the backend is live. */
import { dayFromIso } from '@/lib/dates';
import {
  ERR_SHORT, THRESHOLDS,
  type DashboardQuery, type DisruptionRow, type FailureCause, type IssueBox, type IssueCounts, type IssueList, type IssueListParams,
  type IssueRow, type RecurringErrorRow, type Turn, type TurnIssueRow,
} from '@/models';
import { avg } from '@/lib/format';
import { disruptionsIn, isoAtMinutes, minutesOf } from './incidents';
import { copilotCost, cristalCost, isDenied, isFail, reasonOf, trustOf } from './rules';
import { sampleTurns } from './sampleData';
import { selectTurns } from './select';
import { TABLE_BY_AREA, errorSignature, failedStepOf, noTrace, slowestStepOf, spansOf, timeSplit, turnIdOf } from './spans';

const REVIEW = ['Waiting for review', 'In review', 'Reviewed – fixed'];
const PAGE = 50;

const rowCost = (r: Turn) => cristalCost(r) + copilotCost(r);
const newestFirst = (a: Turn, b: Turn) => minutesOf(b) - minutesOf(a);
const iso = (r: Turn) => isoAtMinutes(minutesOf(r));
const ref = (r: Turn) => ({ turnId: turnIdOf(r), conversationId: r.conv });

/** The 90th-percentile cost among company-data questions. */
const expensiveCut = (rows: Turn[]) => {
  const cs = rows.filter(r => r.type === 'C').map(rowCost).sort((a, b) => a - b);
  return cs.length ? cs[Math.floor(cs.length * 0.9)] : Infinity;
};

/** Which questions each per-question box holds, and how it is sorted. */
function boxRows(box: Exclude<IssueBox, 'disruptions' | 'recurringErrors'>, rows: Turn[]): Turn[] {
  switch (box) {
    case 'failed': return rows.filter(isFail).sort(newestFirst);
    case 'slow': return rows.filter(r => r.wait > THRESHOLDS.slowSeconds).sort((a, b) => b.wait - a.wait);
    case 'lowScore': return rows.filter(r => r.corr != null && Math.min(r.corr, r.comp!, r.grnd!) < THRESHOLDS.quality).sort((a, b) => trustOf(a) - trustOf(b));
    case 'thumbsDown': return rows.filter(r => r.happy === 0).sort(newestFirst);
    case 'expensive': { const cut = expensiveCut(rows); return rows.filter(r => r.type === 'C' && rowCost(r) >= cut).sort((a, b) => rowCost(b) - rowCost(a)); }
    case 'accessDenied': return rows.filter(isDenied).sort(newestFirst);
    case 'missingTrace': return rows.filter(r => r.type === 'C' && noTrace(r)).sort(newestFirst);
  }
}

function turnRow(box: IssueBox, r: Turn): TurnIssueRow {
  const base: TurnIssueRow = { ...ref(r), time: iso(r), person: r.person, question: r.q };
  switch (box) {
    case 'failed': { const e = failedStepOf(r); return { ...base, failedStep: e.step, errorMessage: e.message }; }
    case 'slow': { const k = timeSplit(r), s = slowestStepOf(r); return { ...base, waitSeconds: r.wait, copilotSeconds: k.copilot + k.other, cristalSeconds: k.cristal, slowestStep: s?.name, slowestStepSeconds: s ? s.durationMs / 1000 : undefined }; }
    case 'lowScore': return { ...base, issue: reasonOf(r), trustScore: trustOf(r), reviewStatus: REVIEW[r.id % 3] };
    case 'thumbsDown': return { ...base, trustScore: r.corr == null ? null : trustOf(r), reviewStatus: REVIEW[r.id % 3] };
    case 'expensive': return { ...base, modelCalls: spansOf(r).filter(x => x.kind === 'LLM' && x.source === 'Cristal').length, tokens: r.steps * 1150, cost: rowCost(r) };
    case 'accessDenied': return { ...base, dataAskedFor: TABLE_BY_AREA[r.area] ?? '—' };
    case 'missingTrace': return { ...base, hasAnswer: r.ok };
    default: return base;
  }
}

function disruptionRows(rows: Turn[]): DisruptionRow[] {
  return disruptionsIn(rows).sort((a, b) => b.start - a.start).map(d => ({
    ...ref(d.rows[0]), startedAt: isoAtMinutes(d.start), nextSuccessAt: isoAtMinutes(d.end), minutes: d.minutes,
    cause: ERR_SHORT[d.cause as FailureCause] ?? d.cause, failedQuestions: d.rows.length, people: d.people, firstError: d.firstError,
  }));
}

function recurringRows(rows: Turn[], to: number): RecurringErrorRow[] {
  const groups: Record<string, { step: string; rows: Turn[] }> = {};
  rows.filter(isFail).forEach(r => { const e = failedStepOf(r), k = errorSignature(e.message); (groups[k] ??= { step: e.step, rows: [] }).rows.push(r); });
  return Object.entries(groups).map(([signature, g]) => {
    g.rows.sort((a, b) => minutesOf(a) - minutesOf(b));
    const first = g.rows[0], last = g.rows[g.rows.length - 1];
    const firstEver = sampleTurns().filter(r => isFail(r) && errorSignature(failedStepOf(r).message) === signature).sort((a, b) => minutesOf(a) - minutesOf(b))[0];
    return {
      ...ref(last), signature, step: g.step, times: g.rows.length, firstSeen: iso(first), lastSeen: iso(last),
      thisWeek: g.rows.filter(r => r.day > to - 7).length, lastWeek: g.rows.filter(r => r.day <= to - 7 && r.day > to - 14).length,
      status: firstEver && firstEver.day > to - 7 ? 'new' as const : last.day < to - 3 ? 'stopped' as const : 'ongoing' as const,
    };
  }).sort((a, b) => b.times - a.times);
}

export function issueCounts(q: DashboardQuery): IssueCounts {
  const rows = selectTurns(q, q.from, q.to), to = dayFromIso(q.to)!;
  const d = disruptionsIn(rows);
  const prev = q.prevFrom && q.prevTo ? disruptionsIn(selectTurns(q, q.prevFrom, q.prevTo)).length : null;
  return {
    counts: {
      disruptions: d.length,
      recurringErrors: recurringRows(rows, to).length,
      failed: boxRows('failed', rows).length, slow: boxRows('slow', rows).length, lowScore: boxRows('lowScore', rows).length,
      thumbsDown: boxRows('thumbsDown', rows).length, expensive: boxRows('expensive', rows).length,
      accessDenied: boxRows('accessDenied', rows).length, missingTrace: boxRows('missingTrace', rows).length,
    },
    disruptions: {
      count: d.length, totalMinutes: d.reduce((a, x) => a + x.minutes, 0), avgRecoveryMinutes: d.length ? Math.round(avg(d.map(x => x.minutes))) : 0,
      peopleAffected: new Set(d.flatMap(x => x.rows.map(r => r.person))).size, previousCount: prev,
    },
  };
}

export function issueList(q: DashboardQuery, box: IssueBox, p: IssueListParams): IssueList {
  const rows = selectTurns(q, q.from, q.to), to = dayFromIso(q.to)!;
  let list: IssueRow[];
  if (box === 'disruptions') list = disruptionRows(rows);
  else if (box === 'recurringErrors') list = recurringRows(rows, to);
  else {
    let turns = boxRows(box, rows);
    // Drill-down focus replaces the box's own rule with the selected bar's rule.
    if (p.focusKind === 'failureCause') turns = rows.filter(r => isFail(r) && r.err === p.focusValue).sort(newestFirst);
    if (p.focusKind === 'qualityIssue') turns = rows.filter(r => reasonOf(r) === p.focusValue).sort(newestFirst);
    if (p.focusKind === 'waitBand') turns = rows.filter(r => r.wait >= (p.focusLo ?? 0) && r.wait < (p.focusHi ?? Infinity)).sort((a, b) => b.wait - a.wait);
    list = turns.map(r => turnRow(box, r));
  }
  const s = (p.search ?? '').trim().toLowerCase();
  if (s) {
    list = list.filter(r => {
      const text = 'question' in r ? `${r.question ?? ''} ${r.person}` : 'signature' in r ? r.signature + ' ' + r.step : r.cause + ' ' + r.firstError;
      return text.toLowerCase().includes(s);
    });
  }
  const start = Number(p.cursor ?? 0), limit = p.limit ?? PAGE;
  return { rows: list.slice(start, start + limit), total: list.length, nextCursor: start + limit < list.length ? String(start + limit) : null };
}

