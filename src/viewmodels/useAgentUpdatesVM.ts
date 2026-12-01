import { dayFromIso, dayLabel } from '@/lib/dates';
import { useGlobalFilters } from './useGlobalFilters';

export interface ReleaseNoteVM { key: string; date: string; agent: string; ver: string; note: string }

/** Agent updates that went live inside the selected window, oldest first. */
export function useAgentUpdatesVM(): ReleaseNoteVM[] {
  const { window: w, options } = useGlobalFilters();
  if (!w || !options) return [];
  return options.releases
    .map(r => ({ r, day: dayFromIso(r.liveFrom)! }))
    .filter(x => x.day >= w.cur.from && x.day <= w.cur.to)
    .sort((a, b) => a.day - b.day)
    .map(({ r, day }) => ({ key: r.agent + r.ver, date: dayLabel(day), agent: r.agent, ver: r.ver, note: r.note }));
}
