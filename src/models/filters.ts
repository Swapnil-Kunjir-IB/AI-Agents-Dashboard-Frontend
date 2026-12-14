/**
 * Global filters (shared by all pages) and the date windows they resolve to.
 * Pure functions only: no React, no fetching. The URL holds the filters; the backend receives resolved dates.
 */
import { dayFromIso, dayLabel, firstOfMonth, isoOf, monthName } from '@/lib/dates';
import type { FilterOptions, Release } from './reference';

export type Period = 'today' | '7' | '14' | '30' | 'month' | 'custom';
export type ViewBy = 'dates' | 'versions';

/**
 * View by Versions is switched off until release data exists (config/releases.json in the backend is empty).
 * Set to true to bring back the Dates | Versions switch; the version logic below is kept for that.
 */
export const VERSION_VIEW_ENABLED = false;
export type Agent = Release['agent'];
export type QuestionTypeFilter = 'all' | 'C' | 'G';
export type ResultFilter = 'all' | 'ok' | 'fail';

export interface Filters {
  assistant: string; // agent_name
  view: ViewBy;
  period: Period; // request_time
  from: string; // ISO date, custom range only
  to: string;
  agent: Agent;
  ver: string; // '' = latest
  vcmp: string; // '' = version before, 'none' = no comparison
  channel: string; // channel, 'all'
  person: string; // user_name / user_email contains
  type: QuestionTypeFilter; // uses_databricks
  result: ResultFilter; // state = 'OK'
}

export const DEFAULT_FILTERS: Filters = {
  assistant: 'Cristal', view: 'dates', period: '30', from: '', to: '', agent: 'Cristal', ver: '', vcmp: '',
  channel: 'all', person: '', type: 'all', result: 'all',
};

export const FILTER_LABELS = {
  period: { today: 'Today', '7': 'Last 7 days', '14': 'Last 14 days', '30': 'Last 30 days', month: 'This month', custom: 'Custom range…' } as Record<Period, string>,
  channel: { all: 'All places', Teams: 'Microsoft Teams', 'Copilot (web)': 'Microsoft 365 Copilot (web)' } as Record<string, string>,
  type: { all: 'All questions', C: 'Needed company data', G: 'General (charts, documents…)' } as Record<QuestionTypeFilter, string>,
  result: { all: 'All results', ok: 'Answered', fail: 'Failed' } as Record<ResultFilter, string>,
};

const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : fallback);

/** Turns whatever is in the URL into valid filters. Unknown values fall back to defaults. */
export function parseFilters(search: Record<string, unknown>): Filters {
  const d = DEFAULT_FILTERS;
  return {
    assistant: str(search.assistant, d.assistant),
    // An old link with view=versions falls back to dates while the version view is off.
    view: VERSION_VIEW_ENABLED ? oneOf(search.view, ['dates', 'versions'] as const, d.view) : 'dates',
    period: oneOf(str(search.period), ['today', '7', '14', '30', 'month', 'custom'] as const, d.period),
    from: str(search.from), to: str(search.to),
    agent: oneOf(search.agent, ['Cristal', 'Copilot agent'] as const, d.agent),
    ver: str(search.ver), vcmp: str(search.vcmp),
    channel: str(search.channel, d.channel),
    person: str(search.person),
    type: oneOf(search.type, ['all', 'C', 'G'] as const, d.type),
    result: oneOf(search.result, ['all', 'ok', 'fail'] as const, d.result),
  };
}

// ---------- windows ----------

export interface DayRange { from: number; to: number }
export const daysIn = (w: DayRange) => Math.max(0, w.to - w.from + 1);

export interface ResolvedWindow {
  cur: DayRange;
  days: number;
  /** null when there is nothing to compare with. */
  prev: DayRange | null;
  prevDays: number;
  /** Multiply previous counts by this to compare windows of different lengths (this month vs. last month, versions). */
  scale: number;
  /** "previous 30 days" · "on v1.3" · '' */
  cmpLabel: string;
  /** "last 30 days" · "time Cristal v1.4 has been live (18 Nov – 26 Nov)" */
  periodText: string;
  /** The selected days: "1 Nov – 30 Nov" · "2 Dec". */
  rangeText: string;
  /** Ready for a sentence: "in the last 30 days" · "today" · "from 20 Nov to 26 Nov". */
  periodPhrase: string;
  isVersions: boolean;
  selVer: string;
  cmpVer: string;
  /** Explains a comparison of windows with different lengths (this month, versions); '' otherwise. */
  cmpNote: string;
}

export const releasesOf = (releases: Release[], agent: Agent): Release[] =>
  releases.filter(r => r.agent === agent).sort((a, b) => a.liveFrom.localeCompare(b.liveFrom));

/** Days a version was live: from its release to the day before the next one, clipped to the data. */
export function versionWindow(opts: FilterOptions, agent: Agent, ver: string): DayRange {
  const list = releasesOf(opts.releases, agent), i = list.findIndex(r => r.ver === ver), next = list[i + 1];
  const first = dayFromIso(opts.firstDate)!, last = dayFromIso(opts.lastDate)!;
  return { from: Math.max(first, dayFromIso(list[i].liveFrom)!), to: next ? dayFromIso(next.liveFrom)! - 1 : last };
}

export function resolveWindow(f: Filters, opts: FilterOptions): ResolvedWindow {
  const today = dayFromIso(opts.lastDate)!;
  let wP: DayRange;
  if (f.period === 'today') wP = { from: today, to: today };
  else if (f.period === 'month') wP = { from: firstOfMonth(today), to: today };
  else if (f.period === 'custom') {
    const a = dayFromIso(f.from) ?? today - 6, b = dayFromIso(f.to) ?? today;
    wP = { from: Math.min(a, b), to: Math.max(a, b) };
  } else wP = { from: today - Number(f.period) + 1, to: today };

  const rangeOf = (w: DayRange) => (w.from === w.to ? dayLabel(w.from) : dayLabel(w.from) + ' – ' + dayLabel(w.to));
  if (f.view === 'dates') {
    const days = daysIn(wP);
    // This month is compared with the whole previous month; every other period with the same number of days just before it.
    const isMonth = f.period === 'month';
    const prev = isMonth ? { from: firstOfMonth(wP.from - 1), to: wP.from - 1 } : { from: wP.from - days, to: wP.from - 1 };
    const prevDays = daysIn(prev);
    return {
      cur: wP, days, prev, prevDays, scale: days / prevDays,
      cmpLabel: isMonth ? 'all of ' + monthName(prev.from) : days === 1 ? 'previous day' : 'previous ' + days + ' days',
      periodText: f.period === 'custom' ? rangeOf(wP) : FILTER_LABELS.period[f.period].toLowerCase(),
      rangeText: rangeOf(wP),
      periodPhrase: f.period === 'today' ? 'today' : f.period === 'month' ? 'this month' : f.period === 'custom'
        ? (days === 1 ? 'on ' + dayLabel(wP.from) : 'from ' + dayLabel(wP.from) + ' to ' + dayLabel(wP.to))
        : 'in the ' + FILTER_LABELS.period[f.period].toLowerCase(),
      isVersions: false, selVer: '', cmpVer: '',
      cmpNote: isMonth
        ? 'Showing ' + rangeOf(wP) + ' (' + days + (days === 1 ? ' day' : ' days') + '), compared with all of ' + monthName(prev.from) +
          ' (' + rangeOf(prev) + ', ' + prevDays + ' days). Counts are adjusted to the same number of days; percentages, averages and costs per question compare directly.'
        : '',
    };
  }

  const list = releasesOf(opts.releases, f.agent);
  const selVer = list.some(r => r.ver === f.ver) ? f.ver : list[list.length - 1].ver;
  const selIdx = list.findIndex(r => r.ver === selVer);
  const validCmp = f.vcmp !== '' && f.vcmp !== selVer && (f.vcmp === 'none' || list.some(r => r.ver === f.vcmp));
  const cmpVer = validCmp ? f.vcmp : selIdx > 0 ? list[selIdx - 1].ver : 'none';
  const cur = versionWindow(opts, f.agent, selVer), days = daysIn(cur);
  const prev = cmpVer === 'none' ? null : versionWindow(opts, f.agent, cmpVer);
  const prevDays = prev ? daysIn(prev) : 0;
  return {
    cur, days, prev, prevDays, scale: prev ? days / Math.max(1, prevDays) : 1,
    cmpLabel: prev ? 'on ' + cmpVer : '',
    rangeText: rangeOf(cur),
    periodText: 'time ' + f.agent + ' ' + selVer + ' has been live (' + dayLabel(cur.from) + ' – ' + dayLabel(cur.to) + ')',
    periodPhrase: 'while ' + f.agent + ' ' + selVer + ' has been live (' + dayLabel(cur.from) + ' – ' + dayLabel(cur.to) + ')',
    isVersions: true, selVer, cmpVer,
    cmpNote: 'Showing ' + f.agent + ' ' + selVer + ', live ' + dayLabel(cur.from) + ' – ' + dayLabel(cur.to) + ' (' + days + ' days)' +
      (prev ? ', compared with ' + cmpVer + ', live ' + dayLabel(prev.from) + ' – ' + dayLabel(prev.to) + ' (' + prevDays +
        ' days). Counts are adjusted to the same number of days; percentages, averages and costs per question compare directly.' : '.'),
  };
}

/** Default custom range: the last 7 days of data. */
export const defaultCustomRange = (opts: FilterOptions) => {
  const last = dayFromIso(opts.lastDate)!;
  return { from: isoOf(last - 6), to: opts.lastDate };
};
