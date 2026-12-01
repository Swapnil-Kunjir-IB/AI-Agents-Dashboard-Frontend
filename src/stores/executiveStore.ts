import { create } from 'zustand';
import type { AdoptionCount, ExecSectionId, ExperienceQuestionType, Granularity } from '@/models';

/** Executive summary screen state: summary/full detail per section and each section's own options. In memory only. */
interface ExecutiveState {
  fullDetail: Partial<Record<ExecSectionId, boolean>>;
  setFullDetail: (id: ExecSectionId, on: boolean) => void;

  adoptionBy: Granularity;
  adoptionCount: AdoptionCount;
  experienceType: ExperienceQuestionType;
  experienceBy: Granularity;
  reliabilityBy: Granularity;
  costBy: Granularity;
  set: (patch: Partial<Omit<ExecutiveState, 'set' | 'setFullDetail' | 'fullDetail'>>) => void;
}

export const useExecutiveStore = create<ExecutiveState>()(set => ({
  fullDetail: {},
  setFullDetail: (id, on) => set(s => ({ fullDetail: { ...s.fullDetail, [id]: on } })),
  adoptionBy: 'day',
  adoptionCount: 'users',
  experienceType: 'all',
  experienceBy: 'day',
  reliabilityBy: 'day',
  costBy: 'day',
  set: patch => set(patch),
}));
