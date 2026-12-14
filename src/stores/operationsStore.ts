import { create } from 'zustand';
import type { Granularity, HeatmapRows, IssueBox } from '@/models';

/** Operations screen state: which Issues box is selected and what is typed in each list's search. In memory only. */
interface OperationsState {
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
  issueBox: 'recurringErrors',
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
