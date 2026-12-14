import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';

/** How often the browser asks whether the pipeline has published new data (about 100 bytes per check). */
export const FRESHNESS_POLL_MS = 5 * 60_000;

/**
 * Refresh is switched off for now: the data version is read once when the page opens, with no polling,
 * no re-check on returning to the tab, and the Refresh button flagged TBD. Set to true to switch it back on.
 */
export const REFRESH_ENABLED = false;

/**
 * The current data version. Every data query key includes it, so a new version makes visible
 * sections refetch on their own. Nothing else polls.
 */
export function useFreshness() {
  const q = useQuery({
    queryKey: queryKeys.freshness(),
    queryFn: dashboardService.getFreshness,
    refetchInterval: REFRESH_ENABLED ? FRESHNESS_POLL_MS : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: REFRESH_ENABLED,
    staleTime: REFRESH_ENABLED ? 0 : Infinity,
  });
  return { ...q, version: q.data?.dataVersion };
}
