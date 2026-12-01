import { create } from 'zustand';

/** What the user selected on a chart to get to another page. Shown there as "From Executive summary › …". */
export interface DrillFocus {
  /** Which list or filter the target page should open with. */
  kind: 'failureCause' | 'qualityIssue' | 'waitBand' | 'tool' | 'dataArea' | 'turn';
  /** The selected bar label, e.g. "Cristal couldn’t get the data". */
  value: string;
  /** Range for banded charts (seconds). */
  lo?: number;
  hi?: number;
  /** For kind 'turn': the question to open in the explorer. */
  turnId?: string;
  conversationId?: string;
  /** "From Executive summary › What went wrong" */
  from: string;
  /** Page to go back to. */
  backTo: '/executive' | '/operations';
}

interface DrillState {
  opsFocus: DrillFocus | null;
  explorerFocus: DrillFocus | null;
  setOpsFocus: (f: DrillFocus | null) => void;
  setExplorerFocus: (f: DrillFocus | null) => void;
}

/** Drill-down context between pages. In memory only; a reload starts without it. */
export const useDrillStore = create<DrillState>()(set => ({
  opsFocus: null,
  explorerFocus: null,
  setOpsFocus: f => set({ opsFocus: f }),
  setExplorerFocus: f => set({ explorerFocus: f }),
}));
