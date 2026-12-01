import { useEffect, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useDebounced } from '@/lib/useDebounced';
import { DEFAULT_FILTERS, ISSUE_BOXES, THRESHOLDS, type IssueBox, type IssueListParams, type IssueRow } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';
import { useDrillStore, type DrillFocus } from '@/stores/drillStore';
import { useOperationsStore } from '@/stores/operationsStore';
import { useGlobalFilters } from '../useGlobalFilters';
import { useSectionQuery } from '../useSectionQuery';

export const BOX_TEXT: Record<IssueBox, { label: string; info: string; sub: string; search: string }> = {
  disruptions: { label: 'Disruptions', sub: '', search: 'Search cause or error…',
    info: 'Times when the same problem made questions fail for several people in a short stretch, for example the service going down. Counts each outage once, however many questions it hit.' },
  recurringErrors: { label: 'Recurring errors', sub: 'Same error grouped together, most frequent first · View opens the latest one', search: 'Search error or step…',
    info: 'Failed questions grouped by error message. Each different error counts once, however many times it happened, so one broken query hit 20 times counts as 1.' },
  failed: { label: 'Failed questions', sub: 'View opens the conversation at this question', search: 'Search questions or people…',
    info: 'Questions that got no answer because of an error. Access denied is not counted here; it has its own box.' },
  slow: { label: `Slow answers (over ${THRESHOLDS.slowSeconds / 60} minute)`, sub: 'Slowest first · View opens the conversation at this question', search: 'Search questions or people…',
    info: `Questions that were answered but took more than ${THRESHOLDS.slowSeconds / 60} minute.` },
  lowScore: { label: `Scored under ${THRESHOLDS.quality * 100}% on a check`, sub: 'Lowest trust score first', search: 'Search questions or people…',
    info: `Answers where accuracy, groundedness or completeness scored below ${THRESHOLDS.quality * 100}% in the automatic checks.` },
  thumbsDown: { label: 'Thumbs-down from users', sub: 'Newest first', search: 'Search questions or people…',
    info: 'Answers a person rated with a thumbs-down in Teams or Copilot.' },
  expensive: { label: 'Most expensive (top 10%)', sub: 'Most expensive first', search: 'Search questions or people…',
    info: 'The 10% of company-data questions that cost the most, counting both Copilot and Cristal.' },
  accessDenied: { label: 'Access denied', sub: 'Newest first', search: 'Search questions or people…',
    info: 'Questions Cristal refused because the person does not have access to the data they asked about. This is the access rules working, not a fault.' },
  missingTrace: { label: 'Missing Cristal trace', sub: 'Newest first', search: 'Search questions or people…',
    info: 'Copilot handed the question to Cristal, but no matching Cristal trace was found, so the steps inside Cristal cannot be shown.' },
};

/** Executive drill-down → which box opens and how the list is narrowed. */
function focusToList(f: DrillFocus | null): { box: IssueBox; params: Pick<IssueListParams, 'focusKind' | 'focusValue' | 'focusLo' | 'focusHi'> } | null {
  if (!f) return null;
  if (f.kind === 'failureCause') return { box: 'failed', params: { focusKind: 'failureCause', focusValue: f.value } };
  if (f.kind === 'qualityIssue') return f.value === 'Thumbs-down from users'
    ? { box: 'thumbsDown', params: { focusKind: 'qualityIssue', focusValue: f.value } }
    : { box: 'lowScore', params: { focusKind: 'qualityIssue', focusValue: f.value } };
  if (f.kind === 'waitBand') return { box: 'slow', params: { focusKind: 'waitBand', focusValue: f.value, focusLo: f.lo, focusHi: f.hi } };
  return null;
}

/** Operations › Issues: nine boxes with counts, one list that changes with the selected box. */
export function useIssuesVM() {
  const navigate = useNavigate();
  const { query, version } = useGlobalFilters();
  const opsFocus = useDrillStore(s => s.opsFocus);
  const setOpsFocus = useDrillStore(s => s.setOpsFocus);
  const setExplorerFocus = useDrillStore(s => s.setExplorerFocus);
  const storedBox = useOperationsStore(s => s.issueBox);
  const setIssueBox = useOperationsStore(s => s.setIssueBox);
  const searchText = useOperationsStore(s => s.issueSearch);
  const setIssueSearch = useOperationsStore(s => s.setIssueSearch);

  const focus = focusToList(opsFocus);
  // A drill-down selects its box; picking another box clears the drill-down.
  useEffect(() => { if (focus && storedBox !== focus.box) setIssueBox(focus.box); }, [focus, storedBox, setIssueBox]);
  const box = focus?.box ?? storedBox;

  const counts = useSectionQuery(queryKeys.issueCounts, dashboardService.getIssueCounts);
  const search = useDebounced(searchText[box] ?? '', 300);
  const params = useMemo<IssueListParams>(() => ({ search: search || undefined, ...(focus?.params ?? {}) }), [search, focus?.params]);

  const list = useInfiniteQuery({
    queryKey: query ? queryKeys.issueList(version, query, box, params) : ['dashboard', 'idle'],
    queryFn: async ({ pageParam }) => (await dashboardService.getIssueList(query!, box, { ...params, cursor: pageParam ?? undefined })).data,
    initialPageParam: null as string | null,
    getNextPageParam: last => last.nextCursor,
    enabled: !!query && !!version,
    // Keep the old rows on screen while searching or paging the same list, never across boxes (columns differ).
    placeholderData: (prev, prevQuery) => (prevQuery?.queryKey[4] === box ? prev : undefined),
    staleTime: Infinity,
  });

  const rows: IssueRow[] = list.data?.pages.flatMap(p => p.rows) ?? [];
  const total = list.data?.pages[0]?.total ?? 0;
  const d = counts.data?.disruptions;

  const title = !opsFocus || !focus ? BOX_TEXT[box].label
    : opsFocus.kind === 'waitBand' ? 'Answers that took ' + opsFocus.value.replace('Under', 'under').replace('Over', 'over')
      : BOX_TEXT[box].label + ' · ' + opsFocus.value;
  const sub = box === 'disruptions'
    ? (d && d.count
      ? `${d.count} disruption${d.count > 1 ? 's' : ''} · ${d.totalMinutes} min in total · average recovery up to ${d.avgRecoveryMinutes} min · ${d.peopleAffected} people affected` + (d.previousCount != null ? ` · previous period: ${d.previousCount}` : '')
      : 'No disruptions in this period')
    : BOX_TEXT[box].sub;

  return {
    boxes: ISSUE_BOXES.map(b => ({
      key: b, label: BOX_TEXT[b].label, info: BOX_TEXT[b].info,
      count: counts.data ? String(counts.data.counts[b]) : '…',
      selected: b === box,
      select: () => { setOpsFocus(null); setIssueBox(b); },
    })),
    countsLoading: counts.isPending,
    countsError: counts.error ? 'Couldn’t load the counts.' : '',
    box, title, sub,
    focusNote: opsFocus && focus ? `${opsFocus.from}: ${opsFocus.value} · ${total} question${total === 1 ? '' : 's'}` : '',
    clearFocus: () => setOpsFocus(null),
    backToExecutive: () => navigate({ to: '/executive', search: prev => ({ ...DEFAULT_FILTERS, ...prev }) }),
    search: { value: searchText[box] ?? '', placeholder: BOX_TEXT[box].search, onChange: (v: string) => setIssueSearch(box, v) },
    rows, loading: list.isPending, error: list.error ? 'Couldn’t load this list.' : '', retry: () => list.refetch(),
    emptyText: search ? `Nothing matches “${search}”.` : 'Nothing in this list for the selected period.',
    paging: { shown: rows.length, total, hasMore: !!list.hasNextPage, loadingMore: list.isFetchingNextPage, loadMore: () => list.fetchNextPage() },
    open: (row: IssueRow) => {
      setExplorerFocus({ kind: 'turn', value: 'question' in row ? row.question ?? 'Question' : 'signature' in row ? row.signature : row.cause,
        turnId: row.turnId, conversationId: row.conversationId, from: 'From Operations › ' + title, backTo: '/operations' });
      navigate({ to: '/explorer', search: prev => ({ ...DEFAULT_FILTERS, ...prev }) });
      window.scrollTo(0, 0);
    },
  };
}
