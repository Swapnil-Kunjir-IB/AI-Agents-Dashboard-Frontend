import { formatValue } from '@/lib/metricFormat';
import { fmtMoney, fmtPct } from '@/lib/format';
import type { ExecSectionId, GlanceStatus, GlanceTile } from '@/models';
import type { SideNavItemVM, Tone } from '@/components/common';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { useExecContext, useExecQuery } from './shared';

const STATUS: Record<GlanceStatus, { label: string; tone: Tone }> = {
  on_track: { label: 'On track', tone: 'good' },
  growing: { label: 'Growing', tone: 'good' },
  watch: { label: 'Watch', tone: 'watch' },
  slowing: { label: 'Slowing', tone: 'watch' },
  attention: { label: 'Needs attention', tone: 'bad' },
  unavailable: { label: 'Not connected yet', tone: 'neutral' },
};

const NAME: Record<ExecSectionId, string> = {
  adoption: 'Adoption', quality: 'Answer quality', experience: 'User experience', reliability: 'Reliability', cost: 'Cost',
};

/** Lower is better only for waiting time. */
const HIGHER_IS_BETTER: Record<ExecSectionId, boolean> = { adoption: true, quality: true, experience: false, reliability: true, cost: false };

/** "▲ from 7" / "▼ from 41 sec" / "no change", coloured by whether the change is good. */
function change(t: GlanceTile): Pick<SideNavItemVM, 'detail' | 'detailTone' | 'detailTitle'> {
  if (t.section === 'cost') {
    const share = t.spentSoFar != null && t.target ? t.spentSoFar / t.target : null;
    return { detail: share == null ? '' : fmtPct(share) + ' of budget used', detailTone: 'neutral', detailTitle: t.spentSoFar != null ? 'Spent so far ' + fmtMoney(t.spentSoFar) : '' };
  }
  if (t.value == null || t.previous == null) return { detail: '', detailTone: 'neutral' };
  const prev = formatValue(t.previous, t.unit), now = formatValue(t.value, t.unit);
  if (prev === now) return { detail: 'no change', detailTone: 'neutral' };
  const up = t.value > t.previous;
  return { detail: (up ? '▲' : '▼') + ' from ' + prev, detailTone: up === HIGHER_IS_BETTER[t.section] ? 'good' : 'bad', detailTitle: 'Previous period: ' + prev };
}

/** Left column of the Executive summary: one sentence and the five areas. */
export function useExecSummaryVM() {
  const { assistant, window: w } = useExecContext();
  const selected = useExecutiveStore(s => s.selected), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('summary', undefined, q => dashboardService.getExecSummary(q));
  const h = data?.headline;

  return {
    loading: isPending,
    error: error ? 'Couldn’t load the summary.' : '',
    retry: refetch,
    /** Sentence parts; the view puts the key numbers in bold. */
    headline: h && w ? {
      answered: `${h.answered} of ${h.questions}`, people: `${h.people} people`, period: w.periodPhrase,
      rest: `${h.usedCompanyData} of them used ${assistant} to look up company data. Estimated cost`, spend: fmtMoney(h.spend),
    } : null,
    selected,
    select: (id: string) => set({ selected: id as ExecSectionId }),
    items: (data?.tiles ?? []).map<SideNavItemVM>(t => ({
      id: t.section,
      name: NAME[t.section],
      value: formatValue(t.value, t.unit),
      status: STATUS[t.status].label,
      tone: STATUS[t.status].tone,
      ...change(t),
    })),
  };
}
