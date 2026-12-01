import { create } from 'zustand';
import type { Granularity, HeatmapRows, IssueBox, OpsAreaId } from '@/models';

export type { OpsAreaId };

/** Operations screen state: the selected area, which Issues box is selected and what is typed in each list's search. In memory only. */
interface OperationsState {
  /** The area shown in the panel. */
  selected: OpsAreaId;
  setSelected: (id: OpsAreaId) => void;
  /** Which chart each area shows when it has more than one. */
  chartTab: Partial<Record<OpsAreaId, number>>;
  setChartTab: (id: OpsAreaId, i: number) => void;
  issueBox: IssueBox;
  issueSearch: Partial<Record<IssueBox, string>>;
  setIssueBox: (b: IssueBox) => void;
  setIssueSearch: (b: IssueBox, text: string) => void;
  /** Day/Week, shared by every Operations chart (as in the wireframe). */
  opsBy: Granularity;
  setOpsBy: (g: Granularity) => void;
  usageRows: HeatmapRows;
  setUsageRows: (r: HeatmapRows) => void;
  freshnessSearch: string;
  setFreshnessSearch: (t: string) => void;
}

export const useOperationsStore = create<OperationsState>()(set => ({
  selected: 'issues',
  setSelected: id => set({ selected: id }),
  chartTab: {},
  setChartTab: (id, i) => set(s => ({ chartTab: { ...s.chartTab, [id]: i } })),
  issueBox: 'disruptions',
  issueSearch: {},
  setIssueBox: b => set({ issueBox: b }),
  setIssueSearch: (b, text) => set(s => ({ issueSearch: { ...s.issueSearch, [b]: text } })),
  opsBy: 'day',
  setOpsBy: g => set({ opsBy: g }),
  usageRows: 'weekday',
  setUsageRows: r => set({ usageRows: r }),
  freshnessSearch: '',
  setFreshnessSearch: t => set({ freshnessSearch: t }),
}));
