/** Sample answers for the Conversation explorer. Mirrors the wireframe. Delete once the backend is live. */
import {
  ERR, THRESHOLDS,
  type ConversationDetail, type ConversationList, type ConversationListParams, type DashboardQuery, type FlowSpan, type Turn, type TurnFlow,
  type TurnOutcome, type TurnSummary,
} from '@/models';
import { isoAtMinutes, minutesOf } from './incidents';
import { isDenied, isFail, toolOf, trustOf } from './rules';
import { sampleTurns } from './sampleData';
import { selectTurns } from './select';
import { answerOf, noTrace, spansOf, turnIdOf } from './spans';

const PAGE = 50;
/** How the sample traces were matched, same cycle as the wireframe. */
const MATCH = ['Session ID', 'Session ID', 'Session ID', 'Question text', 'Session ID', 'Time window', 'Session ID', 'Question text'];
const cristalIdOf = (r: Turn) => 'db-' + turnIdOf(r).slice(3);
const outcomeOf = (r: Turn): TurnOutcome => (r.ok ? (r.wait > THRESHOLDS.slowSeconds ? 'Slow' : 'Answered') : isDenied(r) ? 'Access denied' : 'Failed');

let byTurnId: Map<string, Turn> | null = null;
const turnById = (id: string) => (byTurnId ??= new Map(sampleTurns().map(r => [turnIdOf(r), r]))).get(id);
const turnsOfConv = (id: string) => sampleTurns().filter(r => r.conv === id).sort((a, b) => minutesOf(a) - minutesOf(b));

export function conversationList(q: DashboardQuery, p: ConversationListParams): ConversationList {
  const s = (p.search ?? '').trim().toLowerCase();
  const outcomeOk = (r: Turn) => {
    switch (p.outcome ?? 'all') {
      case 'ok': return r.ok;
      case 'fail': return isFail(r);
      case 'denied': return isDenied(r);
      case 'slow': return r.wait > THRESHOLDS.slowSeconds;
      default: return true;
    }
  };
  const focusOk = (r: Turn) =>
    p.focusKind === 'tool' ? toolOf(r) === p.focusValue : p.focusKind === 'dataArea' ? r.area === p.focusValue : p.focusKind === 'conversation' ? r.conv === p.focusValue : true;

  // For a drill-down to one conversation, ignore the window so it is always found.
  const pool = p.focusKind === 'conversation' ? sampleTurns().filter(r => r.conv === p.focusValue) : selectTurns(q, q.from, q.to);
  const hits = pool.filter(r => focusOk(r) && (!p.user || p.user === 'all' || r.person === p.user) && outcomeOk(r)
    && (!p.channel || p.channel === 'all' || r.channel === p.channel) && (!p.tool || p.tool === 'all' || toolOf(r) === p.tool));

  let convs = Array.from(new Set(hits.map(r => r.conv))).map(id => {
    const all = turnsOfConv(id), first = all[0];
    return { id, all, first, text: (id + ' ' + first.person + ' ' + first.email + ' ' + all.map(r => r.q + ' ' + turnIdOf(r) + ' ' + cristalIdOf(r)).join(' ')).toLowerCase() };
  });
  if (s) convs = convs.filter(c => c.text.includes(s));
  convs.sort((a, b) => minutesOf(b.first) - minutesOf(a.first));

  const start = Number(p.cursor ?? 0), limit = p.limit ?? PAGE;
  return {
    total: convs.length,
    withProblemTotal: convs.filter(c => c.all.some(r => !r.ok || r.wait > THRESHOLDS.slowSeconds)).length,
    nextCursor: start + limit < convs.length ? String(start + limit) : null,
    rows: convs.slice(start, start + limit).map(c => ({
      id: c.id, person: c.first.person, email: c.first.email, channel: c.first.channel, startedAt: isoAtMinutes(minutesOf(c.first)),
      questions: c.all.length, withProblem: c.all.filter(r => !r.ok || r.wait > THRESHOLDS.slowSeconds).length,
    })),
  };
}

export function conversationDetail(id: string): ConversationDetail | null {
  const all = turnsOfConv(id);
  if (!all.length) return null;
  const first = all[0];
  return {
    id, person: first.person, email: first.email, channel: first.channel, startedAt: isoAtMinutes(minutesOf(first)),
    turns: all.map<TurnSummary>(r => ({
      turnId: turnIdOf(r),
      cristalTrace: r.type !== 'C' ? 'not-called' : r.err === ERR.TRACE || noTrace(r) ? 'missing' : 'linked',
      cristalTraceId: r.type === 'C' && r.err !== ERR.TRACE && !noTrace(r) ? cristalIdOf(r) : null,
      time: isoAtMinutes(minutesOf(r)), question: r.q, answer: answerOf(r), outcome: outcomeOf(r), waitSeconds: r.wait, tool: toolOf(r),
      feedback: r.happy == null ? null : r.happy ? 'up' : 'down',
      traceMatch: r.type !== 'C' || noTrace(r) ? null : MATCH[r.id % MATCH.length],
      trustScore: r.type === 'C' && r.corr != null ? trustOf(r) : null,
    })),
  };
}

export function turnFlow(turnId: string): TurnFlow | null {
  const r = turnById(turnId);
  if (!r) return null;
  const spans = spansOf(r), totalMs = r.wait * 1000;
  const cristal = spans.find(x => x.source === 'Cristal' && x.depth === 2);
  return {
    turnId, cristalTraceId: r.type === 'C' && !noTrace(r) && r.err !== ERR.TRACE ? cristalIdOf(r) : null, totalMs,
    split: cristal && cristal.kind !== 'Missing' ? { copilotMs: totalMs - cristal.durationMs, cristalMs: cristal.durationMs } : null,
    spans: spans.map<FlowSpan>((x, i) => ({ ...x, spanId: 'sp-' + (r.id * 97 + i).toString(16), traceId: x.source === 'Cristal' ? cristalIdOf(r) : turnIdOf(r) })),
  };
}
