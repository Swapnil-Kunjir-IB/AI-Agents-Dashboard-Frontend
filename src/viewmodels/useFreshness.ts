import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';

/** How often the browser asks whether the pipeline has published new data (about 100 bytes per check). */
export const FRESHNESS_POLL_MS = 5 * 60_000;

/**
 * The current data version. Every data query key includes it, so a new version makes visible
 * sections refetch on their own. Nothing else polls.
 */
export function useFreshness() {
  const q = useQuery({
    queryKey: queryKeys.freshness(),
    queryFn: dashboardService.getFreshness,
    refetchInterval: FRESHNESS_POLL_MS,
    refetchIntervalInBackground: false,
    staleTime: 0,
  });
  return { ...q, version: q.data?.dataVersion };
}
