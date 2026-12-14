import { useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { toast } from 'sonner';
import { usingSampleData } from '@/services/dashboardService';
import { REFRESH_ENABLED, useFreshness } from './useFreshness';

export const PAGES = [
  { to: '/executive', label: 'Executive summary' },
  { to: '/operations', label: 'Operations' },
  { to: '/explorer', label: 'Conversation explorer' },
] as const;

const fmtUtc = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) + ', ' +
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
};

/** Header: data freshness, refresh, download, share. */
export function useAppShellVM() {
  const freshness = useFreshness();
  const fetching = useIsFetching({ queryKey: ['dashboard'] }) > 0;
  const [checking, setChecking] = useState(false);
  const f = freshness.data;

  return {
    pages: PAGES,
    usingSampleData,
    dataLabel: f ? 'Data up to ' + fmtUtc(f.dataThrough) : '',
    delayed: f?.status === 'delayed',
    delayedLabel: f ? 'Data is late · last update ' + fmtUtc(f.lastLoadedAt) : '',
    refreshing: checking || fetching,
    refreshEnabled: REFRESH_ENABLED,
    /** Ask for the data version. A new version changes every query key, so visible sections refetch by themselves. */
    refresh: async () => {
      if (!REFRESH_ENABLED) { toast('Refresh isn’t available yet'); return; }
      setChecking(true);
      const before = f?.dataVersion;
      const res = await freshness.refetch();
      setChecking(false);
      const after = res.data?.dataVersion;
      if (res.error) toast('Couldn’t check for new data. Try again in a moment.');
      else if (after === before) toast('Already up to date · ' + (res.data ? 'data up to ' + fmtUtc(res.data.dataThrough) : ''));
      else toast('New data loaded');
    },
    // Download and Share this view aren't built yet: the buttons carry a TBD flag and say so when selected.
    download: () => toast('Download isn’t available yet'),
    share: () => toast('Share this view isn’t available yet'),
  };
}
