/** Shared helpers for the sample endpoints: windows, buckets, series, metrics. */
import { dayFromIso, isoOf, weekdayMon } from '@/lib/dates';
import type { BreakdownItem, DashboardQuery, Granularity, Metric, SeriesPoint, TimeSeries, Turn } from '@/models';
import { selectTurns } from './select';


export interface Win { rows: Turn[]; from: number; to: number; days: number }

export const windows = (q: DashboardQuery): { cur: Win; prev: Win | null } => {
  const mk = (from: string, to: string): Win => {
    const a = dayFromIso(from)!, b = dayFromIso(to)!;
    return { rows: selectTurns(q, from, to), from: a, to: b, days: b - a + 1 };
  };
  return { cur: mk(q.from, q.to), prev: q.prevFrom && q.prevTo ? mk(q.prevFrom, q.prevTo) : null };
};

export const share = (a: number, b: number) => (b ? a / b : null);

/** Day or Monday–Sunday buckets across [from, to]. */
export function buckets(rows: Turn[], from: number, to: number, g: Granularity) {
  const out: { from: number; to: number; rows: Turn[] }[] = [];
  if (g === 'week') {
    for (let d = from; d <= to;) { const e = Math.min(to, d + 6 - weekdayMon(d)); out.push({ from: d, to: e, rows: rows.filter(r => r.day >= d && r.day <= e) }); d = e + 1; }
  } else {
    for (let d = from; d <= to; d++) out.push({ from: d, to: d, rows: rows.filter(r => r.day === d) });
  }
  return out;
}

export const series = (w: Win, g: Granularity, valuesOf: (rows: Turn[], b: { from: number; to: number }) => Record<string, number | null>): TimeSeries => ({
  granularity: g,
  points: buckets(w.rows, w.from, w.to, g).map<SeriesPoint>(b => ({ from: isoOf(b.from), to: isoOf(b.to), n: b.rows.length, values: valuesOf(b.rows, b) })),
});

export const breakdown = (entries: Record<string, number>): BreakdownItem[] =>
  Object.entries(entries).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

export const metric = (key: string, unit: Metric['unit'], better: Metric['better'], cur: number | null, prev: number | null, extra: Partial<Metric> = {}): Metric =>
  ({ key, unit, better, value: cur, previous: prev, scalable: false, ...extra });

/** Each metric computed for both windows. */
export const both = (c: Win, p: Win | null, fn: (w: Win) => number | null) => [fn(c), p && p.rows.length ? fn(p) : null] as const;

