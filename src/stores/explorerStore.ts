import { create } from 'zustand';
import type { ExplorerFilters } from '@/models';
import type { DrillFocus } from './drillStore';

export type PanelKey = 'conversations' | 'questions' | 'flow' | 'details';

/** Conversation explorer screen state: its own filters, what is selected, which panels the user folded. In memory only. */
interface ExplorerState {
  filters: ExplorerFilters;
  conversationId: string | null;
  turnId: string | null;
  spanIndex: number | null;
  detailTab: 'io' | 'attributes';
  /** User's own open/closed choice per panel; absent = automatic. */
  folded: Partial<Record<PanelKey, boolean>>;
  setFilter: (patch: Partial<ExplorerFilters>) => void;
  selectConversation: (id: string | null) => void;
  selectTurn: (conversationId: string, turnId: string | null, spanIndex?: number | null) => void;
  selectSpan: (i: number | null) => void;
  setDetailTab: (t: 'io' | 'attributes') => void;
  setFolded: (k: PanelKey, folded: boolean | undefined) => void;
  resetSelection: () => void;
  /** A drill-down arrived: clear the explorer's own filters and selection so the target is visible. */
  resetForDrill: (focus: DrillFocus | null) => void;
  /** The drill-down the explorer has already reset itself for. */
  handledFocus: DrillFocus | null;
}

export const DEFAULT_EXPLORER_FILTERS: ExplorerFilters = { search: '', user: 'all', outcome: 'all', channel: 'all', tool: 'all' };

export const useExplorerStore = create<ExplorerState>()(set => ({
  filters: DEFAULT_EXPLORER_FILTERS,
  conversationId: null,
  turnId: null,
  spanIndex: null,
  detailTab: 'io',
  folded: {},
  // Changing a filter starts the selection again, as in the wireframe.
  setFilter: patch => set(s => ({ filters: { ...s.filters, ...patch }, conversationId: null, turnId: null, spanIndex: null, folded: {} })),
  selectConversation: id => set({ conversationId: id, turnId: null, spanIndex: null, folded: {} }),
  selectTurn: (conversationId, turnId, spanIndex = null) => set(s => ({ conversationId, turnId, spanIndex, folded: { ...s.folded, details: undefined } })),
  selectSpan: i => set(s => ({ spanIndex: i, folded: { ...s.folded, details: false } })),
  setDetailTab: t => set({ detailTab: t }),
  setFolded: (k, folded) => set(s => ({ folded: { ...s.folded, [k]: folded } })),
  resetSelection: () => set({ conversationId: null, turnId: null, spanIndex: null, folded: {} }),
  handledFocus: null,
  resetForDrill: focus => set(s => ({ handledFocus: focus, conversationId: null, turnId: null, spanIndex: null, folded: {}, filters: focus ? DEFAULT_EXPLORER_FILTERS : s.filters })),
}));
