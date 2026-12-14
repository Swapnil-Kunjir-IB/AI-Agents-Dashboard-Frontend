import { comparisonLine, formatValue, type Trend } from '@/lib/metricFormat';
import { dayLabel } from '@/lib/dates';
import { fmtPct, fmtWait } from '@/lib/format';
import { metricText, type Better, type ExecSectionId, type GlanceStatus, type GlanceTile, type Metric, type SummaryProblems } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecContext, useExecQuery } from './shared';

const STATUS: Record<GlanceStatus, { label: string; variant: 'good' | 'warn' | 'bad' | 'outline' }> = {
  on_track: { label: 'On track', variant: 'good' },
  growing: { label: 'Growing', variant: 'good' },
  watch: { label: 'Watch', variant: 'warn' },
  slowing: { label: 'Slowing', variant: 'warn' },
  attention: { label: 'Needs attention', variant: 'bad' },
  unavailable: { label: 'Not connected yet', variant: 'warn' },
  none: { label: '', variant: 'outline' }, // no target, so no status tag (cost incurred)
};

interface AreaText { area: string; caption: string; better: Better; info: (a: string, t: GlanceTile) => string; target: (t: GlanceTile) => string }

const AREA: Record<ExecSectionId, AreaText> = {
  adoption: { area: 'Adoption', caption: 'monthly active users (MAU)', better: 'up', target: () => '',
    info: a => `People who used ${a} at least once in the 30 days up to the last day of the selected period, whatever its length, compared with the 30 days before.` },
  quality: { area: 'Answer quality', caption: 'trust score', better: 'up', target: t => (t.status === 'unavailable' ? 'Quality checks aren’t connected yet' : `Target: ${fmtPct(t.target ?? 0.85)} or more`),
    info: () => 'One score for how far answers can be trusted, combining accuracy (40%), groundedness (40%) and completeness (20%).' },
  experience: { area: 'User experience', caption: 'average wait', better: 'down', target: t => `Target: under ${fmtWait(t.target ?? 45)} average wait`,
    info: () => 'Average time people wait for an answer.' },
  reliability: { area: 'Answered without errors', caption: 'got a response', better: 'up', target: t => `Target: ${fmtPct(t.target ?? 0.98)} or more`,
    info: () => 'How many questions got a response without a technical failure.' },
  cost: { area: 'Cost incurred', caption: 'in this period', better: 'none', target: () => '',
    info: () => 'What Copilot and Cristal cost for the questions asked in the selected period.' },
};

/** "▲ Up from 7 · previous 30 days" → "up from 7 · previous 30 days", for use inside a sentence. */
const inSentence = (text: string) => text.replace(/^[▲▼] /, '').replace(/^Up/, 'up').replace(/^Down/, 'down');

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** 60 → "1 minute", 90 → "1 min 30 sec". */
const threshold = (sec: number) => (sec % 60 === 0 ? plural(sec / 60, 'minute', 'minutes') : fmtWait(sec));

/** Concrete problems in the period, only those that happened. */
function problemLines(p: SummaryProblems): string[] {
  return [
    p.failed ? `${p.failed} of ${p.counted} questions failed` + (p.topCause ? `, most often “${p.topCause}”` : '') : '',
    p.slow ? plural(p.slow, 'answer', 'answers') + ` took over ${threshold(p.slowSeconds)}` : '',
    p.denied ? plural(p.denied, 'request was', 'requests were') + ' blocked for missing access rights' : '',
    p.flagged ? plural(p.flagged, 'answer', 'answers') + ' flagged by the quality checks or a thumbs-down' : '',
  ].filter(Boolean);
}

export interface GlanceTileVM {
  id: ExecSectionId; area: string; value: string; caption: string; info: string;
  target: string; change: string; trend: Trend; status: string; unavailable: boolean; variant: 'good' | 'warn' | 'bad' | 'outline'; href: string;
}

/**
 * Summary: five cards (each with its target and change on the previous period), then Going well / Needs attention.
 * The two lists say what the cards don't: other figures that moved, and concrete problems.
 */
export function useExecSummaryVM() {
  const { assistant, window: w } = useExecContext();
  const { data, isPending, error, refetch } = useExecQuery('summary', undefined, q => dashboardService.getExecSummary(q));

  const tiles: GlanceTileVM[] = (data?.tiles ?? []).map(t => {
    const a = AREA[t.section];
    // Cost is a total, so it is adjusted when the windows differ in length (this month vs. all of last month).
    const asMetric: Metric = { key: t.section, value: t.value, previous: t.previous, unit: t.unit, better: a.better, scalable: t.section === 'cost' };
    const c = t.status === 'unavailable' ? { text: '', trend: 'neutral' as Trend } : comparisonLine(asMetric, w);
    return {
      id: t.section, area: a.area, value: formatValue(t.value, t.unit), info: a.info(assistant, t),
      // MAU always covers 30 days, so say which ones: switching from 15 to 30 days doesn't change it.
      caption: t.section === 'adoption' && w ? `${a.caption} · 30 days to ${dayLabel(w.cur.to)}` : a.caption,
      target: a.target(t), unavailable: t.status === 'unavailable', change: c.text, trend: c.trend, status: STATUS[t.status].label, variant: STATUS[t.status].variant, href: '#' + t.section,
    };
  });

  const moves = (data?.changes ?? []).map(m => ({ m, c: comparisonLine(m, w) }))
    .filter(x => x.c.trend !== 'neutral')
    .map(x => ({ good: x.c.trend === 'good', text: `${metricText(x.m.key, assistant).label} ${formatValue(x.m.value, x.m.unit)} (${inSentence(x.c.text)})` }));

  // "Summary · last 15 days (16 Nov – 30 Nov)", so the period the figures cover is always visible.
  const title = !w ? 'Summary' : w.periodText === w.rangeText ? `Summary · ${w.rangeText}` : `Summary · ${w.periodText} (${w.rangeText})`;

  return {
    title,
    loading: isPending,
    error: error ? 'Couldn’t load the summary.' : '',
    retry: refetch,
    tiles,
    goingWell: moves.filter(x => x.good).slice(0, 4).map(x => x.text),
    needsAttention: (data ? problemLines(data.problems) : []).concat(moves.filter(x => !x.good).slice(0, 2).map(x => x.text)),
  };
}
