import { create } from 'zustand';
import type { ExplorerFilters } from '@/models';
import type { DrillFocus } from './drillStore';

/**
 * Conversation explorer screen state: its own filters and what is selected. In memory only.
 * null means "automatic": the first conversation, its first question with a problem, its deepest failed step.
 */
interface ExplorerState {
  filters: ExplorerFilters;
  conversationId: string | null;
  turnId: string | null;
  spanIndex: number | null;
  setFilter: (patch: Partial<ExplorerFilters>) => void;
  selectConversation: (id: string | null) => void;
  selectTurn: (conversationId: string, turnId: string | null) => void;
  selectSpan: (turnId: string, i: number | null) => void;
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
  // Changing a filter starts the selection again.
  setFilter: patch => set(s => ({ filters: { ...s.filters, ...patch }, conversationId: null, turnId: null, spanIndex: null })),
  selectConversation: id => set({ conversationId: id, turnId: null, spanIndex: null }),
  selectTurn: (conversationId, turnId) => set({ conversationId, turnId, spanIndex: null }),
  selectSpan: (turnId, i) => set({ turnId, spanIndex: i }),
  resetSelection: () => set({ conversationId: null, turnId: null, spanIndex: null }),
  handledFocus: null,
  resetForDrill: focus => set(s => ({ handledFocus: focus, conversationId: null, turnId: null, spanIndex: null, filters: focus ? DEFAULT_EXPLORER_FILTERS : s.filters })),
}));
