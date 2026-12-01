import { useEffect, useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useDebounced } from '@/lib/useDebounced';
import { fmtWait, fmtWhen } from '@/lib/format';
import { FILTER_LABELS, TOOLS, type ConversationListParams, type FlowSpan, type TurnOutcome } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';
import { useDrillStore } from '@/stores/drillStore';
import { useExplorerStore, type PanelKey } from '@/stores/explorerStore';
import { useGlobalFilters } from '../useGlobalFilters';

const fmtMs = (v: number) => (v >= 1000 ? (v / 1000).toFixed(2) + ' s' : Math.round(v) + ' ms');
const OUTCOME_VARIANT: Record<TurnOutcome, 'good' | 'warn' | 'bad' | 'note'> = { Answered: 'good', Slow: 'warn', Failed: 'bad', 'Access denied': 'note' };
const TOOL_SHORT: Record<string, string> = { 'Cristal (company data)': 'Cristal', 'No tool (Copilot answered directly)': 'No tool' };

/** The deepest failed step: where to land when opening a question from an issue. */
const firstErrorIndex = (spans: FlowSpan[]) =>
  spans.reduce((best, x, i) => (i > 0 && x.status !== 'OK' && (best < 0 || x.depth > spans[best].depth) ? i : best), -1);

/** Conversation explorer: filters, four panels (Conversations → Questions → End-to-end flow → Step details). */
export function useExplorerVM() {
  const { query, version, options } = useGlobalFilters();
  const focus = useDrillStore(s => s.explorerFocus);
  const st = useExplorerStore();
  const search = useDebounced(st.filters.search, 300);

  // A new drill-down (even one set while this page was closed) clears the explorer's own filters and selection.
  const pendingDrill = focus !== st.handledFocus;
  useEffect(() => { if (pendingDrill) st.resetForDrill(focus); }, [pendingDrill, focus, st]);

  const focusParams: Pick<ConversationListParams, 'focusKind' | 'focusValue'> =
    !focus ? {} : focus.kind === 'turn' ? { focusKind: 'conversation', focusValue: focus.conversationId }
      : focus.kind === 'tool' ? { focusKind: 'tool', focusValue: focus.value } : focus.kind === 'dataArea' ? { focusKind: 'dataArea', focusValue: focus.value } : {};
  const params = useMemo<ConversationListParams>(
    () => ({ ...st.filters, search: search || undefined, ...focusParams }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st.filters.user, st.filters.outcome, st.filters.channel, st.filters.tool, search, focusParams.focusKind, focusParams.focusValue],
  );

  const list = useInfiniteQuery({
    queryKey: query ? queryKeys.conversations(version, query, params) : ['dashboard', 'idle'],
    queryFn: async ({ pageParam }) => (await dashboardService.getConversations(query!, { ...params, cursor: pageParam ?? undefined })).data,
    initialPageParam: null as string | null,
    getNextPageParam: last => last.nextCursor,
    enabled: !!query && !!version,
    staleTime: Infinity,
  });
  const convs = list.data?.pages.flatMap(p => p.rows) ?? [];
  const total = list.data?.pages[0]?.total ?? 0;

  // With a drill-down and nothing chosen yet, open the first conversation (and the question it pointed at).
  const conversationId = st.conversationId ?? (focus && convs[0] ? convs[0].id : null);
  const detail = useQuery({
    queryKey: queryKeys.conversation(version, conversationId ?? ''),
    queryFn: async () => (await dashboardService.getConversation(conversationId!)).data,
    enabled: !!conversationId && !!version,
    staleTime: Infinity,
  });
  const turns = detail.data?.turns ?? [];
  const focusTurnId = focus?.kind === 'turn' && conversationId === focus.conversationId ? focus.turnId : undefined;
  const turnId = st.turnId ?? (focus && detail.data ? (focusTurnId ?? turns[0]?.turnId ?? null) : null);
  const turn = turns.find(t => t.turnId === turnId) ?? null;

  const flow = useQuery({
    queryKey: queryKeys.turnFlow(version, turnId ?? ''),
    queryFn: async () => (await dashboardService.getTurnFlow(turnId!)).data,
    enabled: !!turnId && !!version,
    staleTime: Infinity,
  });
  const spans = flow.data?.spans ?? [];
  const autoSpan = focus && st.turnId == null && st.spanIndex == null ? firstErrorIndex(spans) : -1;
  const spanIndex = st.spanIndex ?? (autoSpan >= 0 ? autoSpan : null);
  const span = spanIndex != null ? spans[spanIndex] ?? null : null;

  // Panels: unavailable ones fold to a strip with a hint; Conversations folds itself once a step is open.
  const available: Record<PanelKey, boolean> = { conversations: true, questions: !!conversationId, flow: !!turnId, details: !!span };
  const auto: Record<PanelKey, boolean> = { conversations: !!span, questions: false, flow: false, details: false };
  const isFolded = (k: PanelKey) => !available[k] || (st.folded[k] ?? auto[k]);
  const hint: Record<PanelKey, string> = { conversations: '', questions: 'Select a conversation', flow: 'Select a question', details: 'Select a step' };
  const panel = (k: PanelKey, title: string, summary: string) => ({
    key: k, title, folded: isFolded(k), available: available[k], summary: available[k] ? summary : hint[k],
    toggle: () => { if (available[k]) st.setFolded(k, !isFolded(k)); },
  });
  const T = flow.data?.totalMs ?? 1;

  return {
    // filters
    search: st.filters.search,
    setSearch: (v: string) => st.setFilter({ search: v }),
    filterSelects: [
      { key: 'user', label: 'User', value: st.filters.user, options: [{ value: 'all', label: 'All users' }].concat((options?.people ?? []).map(p => ({ value: p, label: p }))) },
      { key: 'outcome', label: 'Outcome', value: st.filters.outcome, options: [{ value: 'all', label: 'All outcomes' }, { value: 'ok', label: 'Answered' }, { value: 'fail', label: 'Failed' }, { value: 'denied', label: 'Access denied' }, { value: 'slow', label: 'Slow (over 1 min)' }] },
      { key: 'channel', label: 'Used in', value: st.filters.channel, options: [{ value: 'all', label: FILTER_LABELS.channel.all }].concat((options?.channels ?? []).map(c => ({ value: c, label: FILTER_LABELS.channel[c] ?? c }))) },
      { key: 'tool', label: 'Tool used', value: st.filters.tool, options: [{ value: 'all', label: 'All tools' }].concat(TOOLS.map(t => ({ value: t, label: TOOL_SHORT[t] ?? t }))) },
    ],
    setSelect: (key: string, v: string) => st.setFilter({ [key]: v }),

    panels: {
      conversations: panel('conversations', '1 · Conversations', total + ' found'),
      questions: panel('questions', '2 · Questions', detail.data?.person ?? ''),
      flow: panel('flow', '3 · End-to-end flow', turn && flow.data ? `${fmtWait(turn.waitSeconds)} · ${spans.length} steps` : ''),
      details: panel('details', '4 · Step details', span?.name ?? ''),
    },

    // 1 · conversations
    listLoading: list.isPending, listError: list.error ? 'Couldn’t load conversations.' : '', retryList: () => list.refetch(),
    countText: `${total} conversation${total === 1 ? '' : 's'}`,
    conversations: convs.map(c => ({
      id: c.id, person: c.person, meta: `${fmtWhen(c.startedAt)} · ${c.channel}`, questions: `${c.questions} question${c.questions > 1 ? 's' : ''}`,
      problems: c.withProblem ? `${c.withProblem} with a problem` : '', selected: c.id === conversationId, select: () => st.selectConversation(c.id),
    })),
    hasMore: !!list.hasNextPage, loadingMore: list.isFetchingNextPage, loadMore: () => list.fetchNextPage(),
    noResults: !list.isPending && !convs.length,

    // 2 · questions
    detailLoading: detail.isPending && !!conversationId, detailError: detail.error ? 'Couldn’t load this conversation.' : '',
    convHead: detail.data ? `${detail.data.person} · ${detail.data.email}` : '',
    convMeta: detail.data ? `Conversation ${detail.data.id} · started ${fmtWhen(detail.data.startedAt)} · ${detail.data.channel}` : '',
    turns: turns.map((t, i) => ({
      id: t.turnId, n: 'Question ' + (i + 1), time: fmtWhen(t.time).split(', ')[1], question: t.question, answer: t.answer,
      outcome: t.outcome, variant: OUTCOME_VARIANT[t.outcome],
      meta: `${fmtWait(t.waitSeconds)} · ${t.tool}` + (t.feedback ? (t.feedback === 'up' ? ' · 👍' : ' · 👎') : ''),
      selected: t.turnId === turnId, select: () => st.selectTurn(conversationId!, t.turnId),
    })),

    // 3 · flow
    flowLoading: flow.isPending && !!turnId, flowError: flow.error ? 'Couldn’t load the steps for this question.' : '',
    turnHead: turn?.question ?? null,
    turnMeta: turn ? `Trace ${turn.turnId}` + (turn.cristalTrace === 'linked' ? ` · Cristal trace ${turn.cristalTraceId}` : turn.cristalTrace === 'missing' ? ' · Cristal trace not found' : '') + ` · ${fmtWait(turn.waitSeconds)} end to end` : '',
    split: flow.data ? (flow.data.split ? `Copilot ${fmtMs(flow.data.split.copilotMs)} · Cristal ${fmtMs(flow.data.split.cristalMs)}` : 'Copilot only') : '',
    spans: spans.map((x, i) => ({
      index: i, name: x.name, depth: x.depth, source: x.source, kind: x.kind, duration: fmtMs(x.durationMs),
      status: x.status, left: (x.startMs / T) * 100, width: Math.max(0.6, (x.durationMs / T) * 100),
      selected: i === spanIndex, select: () => st.selectSpan(i),
    })),

    // 4 · details
    span: span && {
      name: span.name, meta: `${span.source} · ${span.kind} · ${fmtMs(span.durationMs)}`, error: span.error,
      input: span.input == null ? null : span.input || '—',
      output: span.output == null ? null : span.output || (span.error ? 'No output (see error above)' : '—'),
      attributes: [
        ['Span name', span.name], ['Source', span.source === 'Cristal' ? 'Cristal (Databricks MLflow trace)' : 'Copilot (App Insights)'],
        ['Type', span.kind], ['Status', span.status], ['Started', '+' + fmtMs(span.startMs) + ' from start of turn'], ['Duration', fmtMs(span.durationMs)],
        ['Model', span.model || '—'], ['Input tokens', span.tokensIn ? span.tokensIn.toLocaleString('en-GB') : '—'],
        ['Output tokens', span.tokensOut ? span.tokensOut.toLocaleString('en-GB') : '—'], ['Estimated cost', span.cost ? '$' + span.cost.toFixed(4) : '—'],
        ['Trace ID', span.traceId], ['Span ID', span.spanId],
      ] as [string, string][],
    },
    detailTab: st.detailTab, setDetailTab: (t: string) => st.setDetailTab(t as 'io' | 'attributes'),
  };
}
