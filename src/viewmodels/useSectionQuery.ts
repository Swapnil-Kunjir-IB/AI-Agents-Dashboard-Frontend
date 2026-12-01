import { keepPreviousData, useQuery, type QueryKey } from '@tanstack/react-query';
import type { ApiResponse, DashboardQuery } from '@/models';
import { useGlobalFilters } from './useGlobalFilters';

/**
 * Fetch one section for the current global filters and data version.
 * Keeps the previous answer on screen while a new one loads, so charts don't flash empty.
 */
export function useSectionQuery<T>(
  keyOf: (version: string, q: DashboardQuery) => QueryKey,
  fetcher: (q: DashboardQuery) => Promise<ApiResponse<T>>,
) {
  const { query, version } = useGlobalFilters();
  const res = useQuery({
    queryKey: query ? keyOf(version, query) : ['dashboard', 'idle'],
    queryFn: async () => (await fetcher(query!)).data,
    enabled: query != null && !!version,
    placeholderData: keepPreviousData,
    staleTime: Infinity, // only a new data version (new key) makes it stale
  });
  return { data: res.data, isPending: res.isPending, isFetching: res.isFetching, error: res.error, refetch: res.refetch };
}
