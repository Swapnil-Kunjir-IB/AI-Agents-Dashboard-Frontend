import { create } from 'zustand';

/**
 * UI-only state that does not belong in the URL or on the server: open panels and similar.
 * In memory only (no persist middleware): a reload starts fresh, and saved preferences belong to the backend.
 * Filters are NOT here: they live in the URL so a shared link opens the same view.
 */
interface UiState {
  moreFiltersOpen: boolean;
  setMoreFiltersOpen: (open: boolean) => void;
  toggleMoreFilters: () => void;
}

export const useUiStore = create<UiState>()(set => ({
  moreFiltersOpen: false,
  setMoreFiltersOpen: open => set({ moreFiltersOpen: open }),
  toggleMoreFilters: () => set(s => ({ moreFiltersOpen: !s.moreFiltersOpen })),
}));
