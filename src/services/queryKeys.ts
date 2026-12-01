import type { DashboardQuery } from '@/models';

/**
 * TanStack Query keys in one place. Every data key includes the data version, so when the pipeline
 * publishes new data the keys change and visible sections refetch together; one screen never mixes versions.
 */
export const queryKeys = {
  all: ['dashboard'] as const,
  freshness: () => [...queryKeys.all, 'freshness'] as const,
  filterOptions: (v: string) => [...queryKeys.all, v, 'filter-options'] as const,
  overview: (v: string, q: DashboardQuery) => [...queryKeys.all, v, 'overview', q] as const,
  exec: (v: string, section: string, q: DashboardQuery, params?: object) => [...queryKeys.all, v, 'exec', section, q, params ?? {}] as const,
  issueCounts: (v: string, q: DashboardQuery) => [...queryKeys.all, v, 'ops', 'issues', q] as const,
  issueList: (v: string, q: DashboardQuery, box: string, params: object) => [...queryKeys.all, v, 'ops', 'issues', box, q, params] as const,
  ops: (v: string, section: string, q: DashboardQuery, params: object) => [...queryKeys.all, v, 'ops', section, q, params] as const,
  conversations: (v: string, q: DashboardQuery, params: object) => [...queryKeys.all, v, 'explorer', 'list', q, params] as const,
  conversation: (v: string, id: string) => [...queryKeys.all, v, 'explorer', 'conversation', id] as const,
  turnFlow: (v: string, turnId: string) => [...queryKeys.all, v, 'explorer', 'flow', turnId] as const,
};
