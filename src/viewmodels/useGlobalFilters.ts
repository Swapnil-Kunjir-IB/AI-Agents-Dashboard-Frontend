import { useCallback, useMemo } from 'react';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { isoOf } from '@/lib/dates';
import { DEFAULT_FILTERS, resolveWindow, type DashboardQuery, type Filters } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';
import { useFreshness } from './useFreshness';

const rootApi = getRouteApi('__root__');

/** Filter options, releases and data bounds. Refetched only when the data version changes. */
export function useFilterOptions() {
  const { version } = useFreshness();
  return useQuery({
    queryKey: queryKeys.filterOptions(version ?? ''),
    queryFn: async () => (await dashboardService.getFilterOptions()).data,
    enabled: !!version,
    staleTime: Infinity,
  });
}

/**
 * The global filters (from the URL), the windows they resolve to, and the query every data call sends.
 * Pages never read the URL themselves; they use this.
 */
export function useGlobalFilters() {
  const filters = rootApi.useSearch();
  const navigate = useNavigate();
  const { version } = useFreshness();
  const { data: options, isPending: optionsLoading, error: optionsError } = useFilterOptions();

  const setFilters = useCallback(
    (patch: Partial<Filters>) => navigate({ to: '.', search: prev => ({ ...prev, ...patch }), replace: true }),
    [navigate],
  );
  const reset = useCallback(() => navigate({ to: '.', search: () => ({ ...DEFAULT_FILTERS }), replace: true }), [navigate]);

  const window = useMemo(() => (options ? resolveWindow(filters, options) : null), [filters, options]);

  const query = useMemo<DashboardQuery | null>(() => {
    if (!window) return null;
    return {
      assistant: filters.assistant, channel: filters.channel, person: filters.person, type: filters.type, result: filters.result,
      from: isoOf(window.cur.from), to: isoOf(window.cur.to),
      prevFrom: window.prev ? isoOf(window.prev.from) : undefined,
      prevTo: window.prev ? isoOf(window.prev.to) : undefined,
    };
  }, [filters, window]);

  return { filters, setFilters, reset, options, optionsLoading, optionsError, window, query, version: version ?? '' };
}
