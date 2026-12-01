/** Turns backend Metric values into display text and the one comparison line every figure card shows. */
import type { Metric, MetricUnit, ResolvedWindow } from '@/models';
import { fmtMoney, fmtPct, fmtWait } from './format';

export type Trend = 'good' | 'bad' | 'neutral';

export function formatValue(v: number | null | undefined, unit: MetricUnit, text?: string): string {
  if (unit === 'text') return text ?? '—';
  if (v == null || Number.isNaN(v)) return '—';
  switch (unit) {
    case 'count': return String(Math.round(v));
    case 'pct': return fmtPct(v);
    case 'seconds': return fmtWait(v);
    case 'usd': return fmtMoney(v);
    case 'decimal': return v.toFixed(1);
    case 'tokens': return Math.round(v).toLocaleString('en-GB');
  }
}

/**
 * "▲ Up from 11 · previous 30 days" in green or red depending on which direction is good.
 * Counts are scaled when the two windows have different lengths (version comparison).
 */
/**
 * The comparison under a figure. `text` is the full sentence ("▲ Up from 7 · previous 30 days");
 * `short` is what fits under a figure when the comparison is already shown in the filters ("▲ from 7").
 */
export function comparisonLine(m: Metric, w: ResolvedWindow | null): { text: string; short: string; trend: Trend } {
  const neutral = (text: string, short = text) => ({ text, short, trend: 'neutral' as const });
  if (m.value == null && m.unavailableReason) return neutral(m.unavailableReason);
  if (m.note && m.previous == null) return neutral(m.note);
  if (!w?.prev) return neutral('No comparison selected');
  if (m.value == null || m.previous == null) return neutral('Nothing to compare with');

  let prev = m.previous, note = '';
  if (m.scalable && w.scale !== 1) { prev = m.previous * w.scale; note = ' (adjusted to the same number of days)'; }
  const label = w.cmpLabel;
  if (formatValue(m.value, m.unit) === formatValue(prev, m.unit)) return neutral('Same as ' + label, 'no change');

  const up = m.value > prev;
  const text = (up ? '▲ Up from ' : '▼ Down from ') + formatValue(prev, m.unit) + ' ' + (label.startsWith('on ') ? label : '· ' + label) + note;
  const short = (up ? '▲' : '▼') + ' from ' + formatValue(prev, m.unit) + (note ? ' (adjusted)' : '');
  if (m.better === 'none') return neutral(text, short);
  return { text, short, trend: up === (m.better === 'up') ? 'good' : 'bad' };
}
