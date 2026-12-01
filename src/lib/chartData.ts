/** Turns backend TimeSeries into rows Recharts can draw, plus release markers and their notes. */
import type { Release, TimeSeries } from '@/models';
import { dayFromIso, dayLabel, dayLabelLong, isWeekend, weekdayMon } from './dates';

export interface ChartRow {
  /** Unique x value (ISO from-date). */
  x: string;
  /** Short axis label: "23 Nov" or "w/c 23 Nov". */
  tick: string;
  /** Tooltip heading: "Mon 23 Nov" or "w/c 23 Nov (part)". */
  title: string;
  weekend: boolean;
  /** Show this tick on the axis (Mondays on daily charts). */
  showTick: boolean;
  n: number;
  [series: string]: string | number | boolean | null;
}

export function toChartRows(s: TimeSeries): ChartRow[] {
  return s.points.map((p, i) => {
    const from = dayFromIso(p.from)!, to = dayFromIso(p.to)!;
    const daily = s.granularity === 'day';
    const monday = from - weekdayMon(from);
    const part = !daily && to - from < 6;
    return {
      x: p.from,
      tick: daily ? dayLabel(from) : 'w/c ' + dayLabel(monday),
      title: daily ? dayLabelLong(from) : 'w/c ' + dayLabel(monday) + (part ? ' (part)' : ''),
      weekend: daily && isWeekend(from),
      // Mondays on daily charts; the first day too unless a Monday follows within 3 days (labels would collide).
      showTick: !daily || weekdayMon(from) === 0 || (i === 0 && weekdayMon(from) <= 3),
      n: p.n,
      ...p.values,
    };
  });
}

export interface ReleaseMarker { x: string; label: string; date: string; note: string }

/** Releases that fall inside the chart, placed on the bucket that contains their first live day. */
export function releaseMarkers(s: TimeSeries, releases: Release[]): ReleaseMarker[] {
  return releases
    .slice()
    .sort((a, b) => a.liveFrom.localeCompare(b.liveFrom))
    .map(r => {
      const d = dayFromIso(r.liveFrom)!;
      const p = s.points.find(pt => dayFromIso(pt.from)! <= d && d <= dayFromIso(pt.to)!);
      return p ? { x: p.from, label: r.agent + ' ' + r.ver, date: dayLabel(d), note: r.note } : null;
    })
    .filter((m): m is ReleaseMarker => m != null);
}
