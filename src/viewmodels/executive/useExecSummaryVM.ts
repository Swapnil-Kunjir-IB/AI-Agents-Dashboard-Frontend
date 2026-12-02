import { formatValue } from '@/lib/metricFormat';
import { fmtMoney, fmtPct, fmtWait } from '@/lib/format';
import type { ExecSectionId, GlanceStatus, GlanceTile } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecContext, useExecQuery } from './shared';

const STATUS: Record<GlanceStatus, { label: string; variant: 'good' | 'warn' | 'bad' | 'outline' }> = {
  on_track: { label: 'On track', variant: 'good' },
  growing: { label: 'Growing', variant: 'good' },
  watch: { label: 'Watch', variant: 'warn' },
  slowing: { label: 'Slowing', variant: 'warn' },
  attention: { label: 'Needs attention', variant: 'bad' },
  unavailable: { label: 'Not connected yet', variant: 'outline' },
};

const AREA: Record<ExecSectionId, { area: string; caption: string; info: (a: string, t: GlanceTile) => string }> = {
  adoption: { area: 'Adoption', caption: 'active users', info: a => `People who asked ${a} at least one question in this period, compared with the period before.` },
  quality: { area: 'Answer quality', caption: 'trust score', info: (_, t) => `One score for how far answers can be trusted, combining accuracy (40%), groundedness (40%) and completeness (20%). Target: ${fmtPct(t.target ?? 0.85)}.` },
  experience: { area: 'User experience', caption: 'average wait', info: (_, t) => `Average time people wait for an answer. Target: under ${fmtWait(t.target ?? 45)}.` },
  reliability: { area: 'Answered without errors', caption: 'got a response', info: (_, t) => `How many questions got a response without a technical failure. Target: ${fmtPct(t.target ?? 0.98)}.` },
  cost: { area: 'Cost', caption: 'forecast for this month', info: (_, t) => `Expected total for this calendar month: what has been spent so far plus the recent daily rate for the days left. Budget: ${fmtMoney(t.target ?? 0)} a month.` },
};

/** One plain sentence per area for Going well / Needs attention. */
const sentence = (t: GlanceTile): string => {
  const v = formatValue(t.value, t.unit);
  switch (t.section) {
    case 'adoption': return `${v} active users` + (t.previous == null ? '' : t.value === t.previous ? ', same as the previous period' : `, ${(t.value ?? 0) > t.previous ? 'up' : 'down'} from ${t.previous}`) + (t.status === 'slowing' ? ' (down on the previous period)' : '');
    case 'quality': return `Trust score ${v} against an ${fmtPct(t.target ?? 0.85)} target`;
    case 'experience': return `Average wait ${v} (target under ${fmtWait(t.target ?? 45)})`;
    case 'reliability': return `${v} of questions answered without errors (target ${fmtPct(t.target ?? 0.98)})`;
    case 'cost': return `Forecast ${v} for the month against a ${fmtMoney(t.target ?? 0)} budget`;
  }
};

/** Summary card: one sentence, Going well / Needs attention, at-a-glance tiles. */
export function useExecSummaryVM() {
  const { assistant, window: w } = useExecContext();
  const { data, isPending, error, refetch } = useExecQuery('summary', undefined, q => dashboardService.getExecSummary(q));
  const tiles = data?.tiles ?? [];
  const isGood = (s: GlanceStatus) => s === 'on_track' || s === 'growing';
  // Areas whose data isn't connected yet are shown as tiles but left out of Going well / Needs attention.
  const judged = tiles.filter(t => t.status !== 'unavailable');
  const h = data?.headline;

  return {
    loading: isPending,
    error: error ? 'Couldn’t load the summary.' : '',
    retry: refetch,
    headline: h && w
      ? `Copilot answered ${h.answered} of ${h.questions} questions for ${h.people} people ${w.periodPhrase}. ${h.usedCompanyData} of them used ${assistant} to look up company data. Estimated cost: ${fmtMoney(h.spend)}.`
      : '',
    goingWell: judged.filter(t => isGood(t.status)).map(sentence),
    needsAttention: judged.filter(t => !isGood(t.status)).map(sentence),
    tiles: tiles.map(t => ({
      id: t.section,
      area: AREA[t.section].area,
      value: formatValue(t.value, t.unit),
      caption: AREA[t.section].caption,
      info: AREA[t.section].info(assistant, t),
      status: STATUS[t.status].label,
      variant: STATUS[t.status].variant,
      href: '#' + t.section,
    })),
  };
}
