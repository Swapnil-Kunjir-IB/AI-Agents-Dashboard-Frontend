import { releaseMarkers, toChartRows } from '@/lib/chartData';
import type { AdoptionCount, Granularity } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { pickKpis, toKpi, useDrill, useExecContext, useExecQuery, useSectionMode } from './shared';

const PRIMARY = ['dau', 'mau', 'stickiness'];
const COUNT_NAME: Record<AdoptionCount, string> = { users: 'Active users', conversations: 'Conversations', questions: 'Questions' };
/** Active users per day is DAU, per week is WAU. */
const countName = (count: AdoptionCount, g: Granularity) => (count === 'users' ? (g === 'week' ? 'Weekly active users' : 'Daily active users') : COUNT_NAME[count]);

export function useAdoptionVM() {
  const { assistant, window: w, releases } = useExecContext();
  const { full, setMode } = useSectionMode('adoption');
  const granularity = useExecutiveStore(s => s.adoptionBy), count = useExecutiveStore(s => s.adoptionCount), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('adoption', { granularity, count }, dashboardService.getExecAdoption);
  const drill = useDrill();
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));
  const name = countName(count, granularity);

  return {
    id: 'adoption' as const,
    title: 'Adoption',
    question: `Is ${assistant} being taken up, and is use spreading across teams?`,
    full, setMode, loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    granularity, setGranularity: (v: string) => set({ adoptionBy: v as Granularity }),
    count, setCount: (v: string) => set({ adoptionCount: v as AdoptionCount }),
    kpis: pickKpis(kpis, PRIMARY, full),
    useOverTime: data && {
      title: 'Use over time',
      sub: `${name} ${granularity === 'week' ? 'per week' : 'per day'} · hover for the exact number`,
      seriesName: name,
      rows: toChartRows(data.useOverTime),
      releases: releaseMarkers(data.useOverTime, releases),
    },
    tools: data?.tools ?? [],
    openTool: (item: { label: string; value: number }) => drill.toExplorer('tool', 'Which tools Copilot used', item),
    dataAreas: data?.dataAreas ?? [],
    openArea: (item: { label: string; value: number }) => drill.toExplorer('dataArea', 'Most-asked-about data', item),
  };
}
