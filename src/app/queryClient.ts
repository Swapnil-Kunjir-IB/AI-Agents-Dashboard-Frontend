import { QueryClient } from '@tanstack/react-query';

/** Server data cache, in memory only (no persister): the backend is the source of truth. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 },
  },
});
