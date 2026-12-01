/** Disruptions: three or more failures with the same cause, each within 45 minutes of the last. Shared by Executive and Operations. */
import { ERR, type Turn } from '@/models';
import { isFail } from './rules';
import { sampleTurns } from './sampleData';
import { failedStepOf } from './spans';

/** Minutes since epoch (sample timestamps are UTC). */
export const minutesOf = (r: Turn) => r.day * 1440 + Number(r.time.slice(0, 2)) * 60 + Number(r.time.slice(3, 5));
export const isoAtMinutes = (m: number) => new Date(m * 60_000).toISOString();

export interface Disruption {
  cause: string;
  start: number;
  end: number;
  minutes: number;
  rows: Turn[];
  people: number;
  firstError: string;
}

export function disruptionsIn(rows: Turn[]): Disruption[] {
  const failed = rows.filter(isFail).sort((a, b) => minutesOf(a) - minutesOf(b));
  const groups: { cause: string; rows: Turn[]; first: number; last: number }[] = [];
  failed.forEach(r => {
    const t = minutesOf(r);
    let g = null;
    for (let i = groups.length - 1; i >= 0; i--) if (groups[i].cause === r.err && t - groups[i].last <= 45) { g = groups[i]; break; }
    if (g) { g.rows.push(r); g.last = t; } else groups.push({ cause: r.err, rows: [r], first: t, last: t });
  });
  return groups.filter(g => g.rows.length >= 3).map(g => {
    const side = g.cause === ERR.COPILOT ? 'G' : 'C';
    const next = sampleTurns().filter(x => x.ok && x.type === side && minutesOf(x) > g.last).sort((a, b) => minutesOf(a) - minutesOf(b))[0];
    const end = next ? minutesOf(next) : g.last + 5;
    return { cause: g.cause, start: g.first, end, minutes: end - g.first, rows: g.rows, people: new Set(g.rows.map(r => r.person)).size, firstError: failedStepOf(g.rows[0]).message };
  });
}
