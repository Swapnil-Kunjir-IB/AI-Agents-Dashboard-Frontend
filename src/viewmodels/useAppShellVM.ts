import { useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { toast } from 'sonner';
import { usingSampleData } from '@/services/dashboardService';
import { useFreshness } from './useFreshness';
import { useOverview } from './useOverview';

export const PAGES = [
  { to: '/executive', label: 'Executive summary' },
  { to: '/operations', label: 'Operations' },
  { to: '/explorer', label: 'Conversation explorer' },
] as const;

/** "33 min ago", "2 h ago", "just now". */
const ago = (iso: string, now = Date.now()) => {
  const min = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (min < 1) return 'just now';
  if (min < 60) return min + ' min ago';
  const h = Math.round(min / 60);
  return h < 48 ? h + ' h ago' : Math.round(h / 24) + ' days ago';
};

const fmtUtc = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) + ', ' +
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
};

/** Header: data freshness, refresh, download, share. */
export function useAppShellVM() {
  const freshness = useFreshness();
  const overview = useOverview();
  const fetching = useIsFetching({ queryKey: ['dashboard'] }) > 0;
  const [checking, setChecking] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const f = freshness.data;

  return {
    pages: PAGES,
    usingSampleData,
    dataLabel: f ? 'Updated ' + ago(f.lastLoadedAt) : '',
    dataTitle: f ? 'Data up to ' + fmtUtc(f.dataThrough) : '',
    delayed: f?.status === 'delayed',
    delayedLabel: f ? 'Data is late · last update ' + fmtUtc(f.lastLoadedAt) : '',
    refreshing: checking || fetching,
    /** Ask for the data version. A new version changes every query key, so visible sections refetch by themselves. */
    refresh: async () => {
      setChecking(true);
      const before = f?.dataVersion;
      const res = await freshness.refetch();
      setChecking(false);
      const after = res.data?.dataVersion;
      if (res.error) toast('Couldn’t check for new data. Try again in a moment.');
      else if (after === before) toast('Already up to date · ' + (res.data ? 'data up to ' + fmtUtc(res.data.dataThrough) : ''));
      else toast('New data loaded');
    },
    // Downloads are produced by the backend; these confirm the request until those endpoints exist.
    downloadPdf: () => toast('Preparing PDF of this page…'),
    downloadCsv: () => toast(`Downloading ${overview.data?.current.questions ?? 0} rows as CSV…`),
    downloadSlide: () => toast('Preparing a one-slide summary…'),
    shareOpen, setShareOpen,
    openShare: () => setShareOpen(true),
    shareUrl: shareOpen ? window.location.href : '',
    copyLink: async () => {
      try { await navigator.clipboard.writeText(window.location.href); toast('Link copied'); }
      catch { toast('Select the link and copy it'); return; }
      setShareOpen(false);
    },
  };
}
