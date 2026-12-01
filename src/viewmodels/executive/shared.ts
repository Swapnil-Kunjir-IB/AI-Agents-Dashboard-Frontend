import { useNavigate } from '@tanstack/react-router';
import { dayLabel } from '@/lib/dates';
import { comparisonLine, formatValue, type Trend } from '@/lib/metricFormat';
import { DEFAULT_FILTERS, metricText, type ApiResponse, type BreakdownItem, type DashboardQuery, type ExecSectionId, type Metric, type ResolvedWindow } from '@/models';
import { queryKeys } from '@/services/queryKeys';
import { useDrillStore, type DrillFocus } from '@/stores/drillStore';
import { useExecutiveStore } from '@/stores/executiveStore';
import { useOperationsStore, type OpsAreaId } from '@/stores/operationsStore';
import { useGlobalFilters } from '../useGlobalFilters';
import { useSectionQuery } from '../useSectionQuery';

export interface KpiVM { key: string; label: string; value: string; info: string; sub: string; title: string; trend: Trend }

export const toKpi = (m: Metric, assistant: string, w: ResolvedWindow | null): KpiVM => {
  const t = metricText(m.key, assistant), c = comparisonLine(m, w);
  return { key: m.key, label: t.label, info: t.info, value: formatValue(m.value, m.unit), sub: c.short, title: c.text, trend: c.trend };
};

/** Fetch one executive section; its own options are part of the cache key. */
export function useExecQuery<T, P extends object | undefined>(section: ExecSectionId | 'summary', params: P, fetch: (q: DashboardQuery, p: P) => Promise<ApiResponse<T>>) {
  return useSectionQuery<T>((v, q) => queryKeys.exec(v, section, q, params), q => fetch(q, params));
}

/**
 * Headline figures for the strip (the primary ones first, topped up to four) and the rest for "More figures".
 */
export function splitKpis(all: KpiVM[], primary: string[], strip = 4) {
  const first = primary.map(k => all.find(x => x.key === k)).filter((x): x is KpiVM => !!x);
  const ordered = [...first, ...all.filter(x => !primary.includes(x.key))];
  return { kpis: ordered.slice(0, strip), moreKpis: ordered.slice(strip) };
}

/** Section context every executive view-model needs. */
export function useExecContext() {
  const { filters, window, options } = useGlobalFilters();
  return { assistant: filters.assistant, window, releases: options?.releases ?? [], range: rangeOf(window) };
}

/** "28 Oct – 26 Nov" for the top right of charts. */
export const rangeOf = (w: ResolvedWindow | null) => (w ? dayLabel(w.cur.from) + ' – ' + dayLabel(w.cur.to) : '');

/** Selecting a bar opens the matching list on Operations or the Conversation explorer. */
export function useDrill() {
  const navigate = useNavigate();
  const setOpsFocus = useDrillStore(s => s.setOpsFocus);
  const setExplorerFocus = useDrillStore(s => s.setExplorerFocus);
  const setOpsArea = useOperationsStore(s => s.setSelected);
  const go = (to: '/operations' | '/explorer') => {
    navigate({ to, search: prev => ({ ...DEFAULT_FILTERS, ...prev }) });
    window.scrollTo(0, 0);
  };
  return {
    /** "See the detail in Operations →" */
    toOpsArea: (id: OpsAreaId) => { setOpsArea(id); go('/operations'); },
    toOperations: (kind: DrillFocus['kind'], chart: string, item: BreakdownItem) => {
      setOpsArea('issues');
      setOpsFocus({ kind, value: item.label, lo: item.lo, hi: item.hi, from: 'From Executive summary › ' + chart, backTo: '/executive' });
      go('/operations');
    },
    toExplorer: (kind: DrillFocus['kind'], chart: string, item: BreakdownItem) => {
      setExplorerFocus({ kind, value: item.label, from: 'From Executive summary › ' + chart, backTo: '/executive' });
      go('/explorer');
    },
  };
}

/** Which chart an area shows when it has more than one. */
export function useChartTab(id: ExecSectionId) {
  const chartIndex = useExecutiveStore(s => s.chartTab[id] ?? 0), setChartTab = useExecutiveStore(s => s.setChartTab);
  return { chartIndex, onChartIndex: (i: number) => setChartTab(id, i) };
}
