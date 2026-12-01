import { formatValue } from '@/lib/metricFormat';
import type { OpsAreaId, OpsAreaStatus } from '@/models';
import type { SideNavItemVM, Tone } from '@/components/common';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';
import { useDrillStore } from '@/stores/drillStore';
import { useOperationsStore } from '@/stores/operationsStore';
import { useGlobalFilters } from '../useGlobalFilters';
import { useSectionQuery } from '../useSectionQuery';

export const OPS_AREAS: { id: OpsAreaId; name: string; group: string }[] = [
  { id: 'issues', name: 'Issues', group: 'Investigate' },
  { id: 'early-warnings', name: 'Early warnings', group: 'Health' },
  { id: 'performance', name: 'Performance', group: 'Health' },
  { id: 'failures', name: 'Failures and errors', group: 'Health' },
  { id: 'sql-health', name: 'SQL health', group: 'Health' },
  { id: 'quality-checks', name: 'Quality checks and review', group: 'Health' },
  { id: 'consumption', name: 'Consumption and cost', group: 'Spend and use' },
  { id: 'usage', name: 'Usage patterns', group: 'Spend and use' },
  { id: 'data-freshness', name: 'Source data freshness', group: 'Data and platform' },
  { id: 'telemetry', name: 'Telemetry health', group: 'Data and platform' },
  { id: 'releases', name: 'Release history', group: 'Data and platform' },
];

/** Group heading shown before the first area of each group. */
const GROUPS = Object.fromEntries(OPS_AREAS.filter((a, i) => i === 0 || OPS_AREAS[i - 1].group !== a.group).map(a => [a.id, a.group]));

const STATUS: Record<OpsAreaStatus, { label: string; tone: Tone }> = {
  on_track: { label: 'On track', tone: 'good' },
  watch: { label: 'Watch', tone: 'watch' },
  attention: { label: 'Needs attention', tone: 'bad' },
  none: { label: '', tone: 'neutral' },
};

/** Left column of Operations: one sentence and every area with its figure and status. */
export function useOpsSummaryVM() {
  const { window: w } = useGlobalFilters();
  const selected = useOperationsStore(s => s.selected), setSelected = useOperationsStore(s => s.setSelected);
  const setOpsFocus = useDrillStore(s => s.setOpsFocus);
  const q = useSectionQuery((v, query) => queryKeys.ops(v, 'summary', query, {}), dashboardService.getOpsSummary);
  const d = q.data;

  return {
    loading: q.isPending,
    error: q.error ? 'Couldn’t load the summary.' : '',
    retry: () => q.refetch(),
    lede: d && w ? { period: w.periodText, questions: d.questions, failed: d.failed, waitingReview: d.waitingReview } : null,
    groups: GROUPS,
    selected,
    // Choosing another area leaves any Executive drill-down behind.
    select: (id: string) => { if (id !== 'issues') setOpsFocus(null); setSelected(id as OpsAreaId); window.scrollTo(0, 0); },
    items: OPS_AREAS.map<SideNavItemVM>(a => {
      const s = d?.areas.find(x => x.id === a.id);
      return {
        id: a.id, name: a.name,
        value: s ? formatValue(s.value, s.unit, s.text) : '…',
        status: s ? (s.status === 'none' ? s.statusText ?? '' : STATUS[s.status].label) : '',
        tone: s ? STATUS[s.status].tone : 'neutral',
        detail: s?.detail ?? '',
      };
    }),
  };
}
