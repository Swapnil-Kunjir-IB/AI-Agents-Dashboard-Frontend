import { useNavigate } from '@tanstack/react-router';
import { comparisonLine, formatValue, type Trend } from '@/lib/metricFormat';
import { DEFAULT_FILTERS, metricText, type ApiResponse, type BreakdownItem, type DashboardQuery, type ExecSectionId, type IssueBox, type Metric, type ResolvedWindow } from '@/models';
import { queryKeys } from '@/services/queryKeys';
import { useDrillStore, type DrillFocus } from '@/stores/drillStore';
import { useExecutiveStore } from '@/stores/executiveStore';
import { useOperationsStore } from '@/stores/operationsStore';
import { useGlobalFilters } from '../useGlobalFilters';
import { useSectionQuery } from '../useSectionQuery';

export interface KpiVM { key: string; label: string; value: string; info: string; sub: string; trend: Trend }

export const toKpi = (m: Metric, assistant: string, w: ResolvedWindow | null): KpiVM => {
  const t = metricText(m.key, assistant), c = comparisonLine(m, w);
  return { key: m.key, label: t.label, info: t.info, value: formatValue(m.value, m.unit), sub: c.text, trend: c.trend };
};

/** Fetch one executive section; its own options are part of the cache key. */
export function useExecQuery<T, P extends object | undefined>(section: ExecSectionId | 'summary', params: P, fetch: (q: DashboardQuery, p: P) => Promise<ApiResponse<T>>) {
  return useSectionQuery<T>((v, q) => queryKeys.exec(v, section, q, params), q => fetch(q, params));
}

/** Summary / Full detail switch for one section. */
export function useSectionMode(id: ExecSectionId) {
  const full = useExecutiveStore(s => !!s.fullDetail[id]);
  const setFullDetail = useExecutiveStore(s => s.setFullDetail);
  return { full, setMode: (m: 'summary' | 'full') => setFullDetail(id, m === 'full') };
}

/** "Full detail adds 5 more figures, 2 more charts." */
export function moreText(full: boolean, extraFigures: number, extraCharts: number, extra?: string) {
  if (full) return 'Showing full detail. Individual questions are on the Operations page.';
  const bits: string[] = [];
  if (extraFigures) bits.push(`${extraFigures} more figure${extraFigures > 1 ? 's' : ''}`);
  if (extraCharts) bits.push(`${extraCharts} more chart${extraCharts > 1 ? 's' : ''}`);
  if (extra) bits.push(extra);
  return 'Full detail adds ' + bits.join(', ') + '.';
}

/** Primary figures in summary mode, all figures in full detail, in the order given. */
export function pickKpis(all: KpiVM[], primary: string[], full: boolean) {
  return full ? all : primary.map(k => all.find(x => x.key === k)).filter((x): x is KpiVM => !!x);
}

/** Section context every executive view-model needs. */
export function useExecContext() {
  const { filters, window, options } = useGlobalFilters();
  return { assistant: filters.assistant, window, releases: options?.releases ?? [] };
}

/** Selecting a bar opens the matching list on Operations or the Conversation explorer. */
export function useDrill() {
  const navigate = useNavigate();
  const setOpsFocus = useDrillStore(s => s.setOpsFocus);
  const setExplorerFocus = useDrillStore(s => s.setExplorerFocus);
  const setIssueBox = useOperationsStore(s => s.setIssueBox);
  const go = (to: '/operations' | '/explorer') => {
    navigate({ to, search: prev => ({ ...DEFAULT_FILTERS, ...prev }) });
    window.scrollTo(0, 0);
  };
  return {
    /** Opens one Issues list on Operations (Slow answers, Failed questions…) without a bar filter. */
    toIssues: (box: IssueBox) => {
      setOpsFocus(null);
      setIssueBox(box);
      go('/operations');
    },
    toOperations: (kind: DrillFocus['kind'], chart: string, item: BreakdownItem) => {
      setOpsFocus({ kind, value: item.label, lo: item.lo, hi: item.hi, from: 'From Executive summary › ' + chart, backTo: '/executive' });
      go('/operations');
    },
    toExplorer: (kind: DrillFocus['kind'], chart: string, item: BreakdownItem) => {
      setExplorerFocus({ kind, value: item.label, from: 'From Executive summary › ' + chart, backTo: '/executive' });
      go('/explorer');
    },
  };
}
