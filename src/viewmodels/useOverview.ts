import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';
import { useSectionQuery } from './useSectionQuery';

/** Totals for the current filters (filter bar count line, placeholder pages). */
export function useOverview() {
  return useSectionQuery(queryKeys.overview, dashboardService.getOverview);
}
