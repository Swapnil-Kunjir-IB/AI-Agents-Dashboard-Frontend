import { create } from 'zustand';
import type { AdoptionCount, ExecSectionId, ExperienceQuestionType, Granularity } from '@/models';

/** Executive summary screen state: the selected area and the areas' own options. In memory only. */
interface ExecutiveState {
  selected: ExecSectionId;
  /** Day | Week, shared by every area's chart. */
  by: Granularity;
  adoptionCount: AdoptionCount;
  experienceType: ExperienceQuestionType;
  /** Which chart each area shows when it has more than one (index). */
  chartTab: Partial<Record<ExecSectionId, number>>;
  set: (patch: Partial<Omit<ExecutiveState, 'set' | 'setChartTab'>>) => void;
  setChartTab: (id: ExecSectionId, i: number) => void;
}

export const useExecutiveStore = create<ExecutiveState>()(set => ({
  selected: 'adoption',
  by: 'day',
  adoptionCount: 'users',
  experienceType: 'all',
  chartTab: {},
  set: patch => set(patch),
  setChartTab: (id, i) => set(s => ({ chartTab: { ...s.chartTab, [id]: i } })),
}));
