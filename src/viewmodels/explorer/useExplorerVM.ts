import { useEffect, useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useDebounced } from '@/lib/useDebounced';
import { fmtPct, fmtWait, fmtWhen } from '@/lib/format';
import { FILTER_LABELS, TOOLS, type ConversationListParams, type FlowSpan, type TurnOutcome, type TurnSummary } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';
import { useDrillStore } from '@/stores/drillStore';
import { useExplorerStore } from '@/stores/explorerStore';
import { useGlobalFilters } from '../useGlobalFilters';

const fmtMs = (v: number) => (v >= 1000 ? (v / 1000).toFixed(2) + ' s' : Math.round(v) + ' ms');
const OUTCOME_TONE: Record<TurnOutcome, 'good' | 'watch' | 'bad' | 'neutral'> = { Answered: 'good', Slow: 'watch', Failed: 'bad', 'Access denied': 'neutral' };
const TOOL_SHORT: Record<string, string> = { 'Cristal (company data)': 'Cristal', 'No tool (Copilot answered directly)': 'No tool' };

/** The deepest failed step: where to land when opening a question from an issue. */
const firstErrorIndex = (spans: FlowSpan[]) =>
  spans.reduce((best, x, i) => (i > 0 && x.status !== 'OK' && (best < 0 || x.depth > spans[best].depth) ? i : best), -1);

/** Conversation explorer: list on the left, the selected conversation's question, flow and step on the right. Something is always selected. */
export function useExplorerVM() {
  const { query, version, options, window: w } = useGlobalFilters();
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

  // Selection always lands on something: the first conversation, the question a drill-down pointed at
  // (or the first one with a problem), and the deepest failed step (or the first step).
  const conversationId = st.conversationId ?? convs[0]?.id ?? null;
  const detail = useQuery({
    queryKey: queryKeys.conversation(version, conversationId ?? ''),
    queryFn: async () => (await dashboardService.getConversation(conversationId!)).data,
    enabled: !!conversationId && !!version,
    staleTime: Infinity,
  });
  const turns = detail.data?.turns ?? [];
  const focusTurnId = focus?.kind === 'turn' && conversationId === focus.conversationId ? focus.turnId : undefined;
  const problem = (t: TurnSummary) => t.outcome !== 'Answered';
  const turnId = st.turnId ?? focusTurnId ?? (turns.find(problem) ?? turns[0])?.turnId ?? null;
  const turn = turns.find(t => t.turnId === turnId) ?? null;
  const turnNo = turn ? turns.indexOf(turn) + 1 : 0;

  const flow = useQuery({
    queryKey: queryKeys.turnFlow(version, turnId ?? ''),
    queryFn: async () => (await dashboardService.getTurnFlow(turnId!)).data,
    enabled: !!turnId && !!version,
    staleTime: Infinity,
  });
  const spans = flow.data?.spans ?? [];
  const firstErr = firstErrorIndex(spans);
  const spanIndex = st.spanIndex != null && st.turnId === turnId ? Math.min(st.spanIndex, spans.length - 1) : spans.length ? (firstErr >= 0 ? firstErr : 0) : null;
  const span = spanIndex != null ? spans[spanIndex] ?? null : null;
  const T = flow.data?.totalMs ?? 1;
  const people = options?.people ?? [];

  return {
    // left column
    periodPhrase: w?.periodPhrase ?? '',
    lede: list.data ? { total, problems: list.data.pages[0]?.withProblemTotal ?? 0 } : null,
    search: st.filters.search,
    setSearch: (v: string) => st.setFilter({ search: v }),
    filterMenus: [
      { key: 'outcome', value: st.filters.outcome, options: [{ value: 'all', label: 'All outcomes' }, { value: 'ok', label: 'Answered' }, { value: 'fail', label: 'Failed' }, { value: 'denied', label: 'Access denied' }, { value: 'slow', label: 'Slow (over 1 min)' }] },
      { key: 'user', value: st.filters.user, options: [{ value: 'all', label: 'All users' }].concat(people.slice().sort().map(p => ({ value: p, label: p }))) },
      { key: 'tool', value: st.filters.tool, options: [{ value: 'all', label: 'All tools' }].concat(TOOLS.map(t => ({ value: t, label: TOOL_SHORT[t] ?? t }))) },
      { key: 'channel', value: st.filters.channel, options: [{ value: 'all', label: FILTER_LABELS.channel.all }].concat((options?.channels ?? []).map(c => ({ value: c, label: c === 'Teams' ? 'Microsoft Teams' : c }))) },
    ],
    setFilter: (key: string, v: string) => st.setFilter({ [key]: v }),
    listLoading: list.isPending, listError: list.error ? 'Couldn’t load conversations.' : '', retryList: () => list.refetch(),
    conversations: convs.map(c => ({
      id: c.id, person: c.person, when: fmtWhen(c.startedAt),
      meta: `${c.questions} question${c.questions > 1 ? 's' : ''} · ${c.channel}`,
      problems: c.withProblem ? `${c.withProblem} with a problem` : '',
      selected: c.id === conversationId, select: () => st.selectConversation(c.id),
    })),
    shownText: total > convs.length ? `Showing the newest ${convs.length} of ${total} · search to find older ones` : '',
    hasMore: !!list.hasNextPage, loadingMore: list.isFetchingNextPage, loadMore: () => list.fetchNextPage(),
    noResults: !list.isPending && !convs.length,

    // conversation header
    detailLoading: detail.isPending && !!conversationId, detailError: detail.error ? 'Couldn’t load this conversation.' : '',
    conv: detail.data && {
      person: detail.data.person, email: detail.data.email,
      meta: `Conversation ${detail.data.id} · started ${fmtWhen(detail.data.startedAt)} · ${detail.data.channel}`,
    },
    turnOptions: turns.length > 1 ? turns.map((t, i) => ({ value: t.turnId, label: `Question ${i + 1}` + (problem(t) ? ' ⚠' : '') })) : [],
    turnId: turnId ?? '',
    selectTurn: (id: string) => st.selectTurn(conversationId!, id),

    // selected question
    figures: turn ? [
      { key: 'outcome', label: 'Outcome', value: turn.outcome, tone: OUTCOME_TONE[turn.outcome],
        sub: turn.outcome === 'Answered' ? 'No errors' : turn.outcome === 'Slow' ? 'Answered, but over 1 min' : turn.outcome === 'Access denied' ? 'Blocked by data permissions' : flowError(spans) },
      { key: 'wait', label: 'Wait time', value: fmtWait(turn.waitSeconds),
        sub: flow.data ? (flow.data.split ? `Copilot ${fmtMs(flow.data.split.copilotMs)} · Cristal ${fmtMs(flow.data.split.cristalMs)}` : 'Copilot only') : '' },
      { key: 'tool', label: 'Tool used', value: TOOL_SHORT[turn.tool] ?? turn.tool,
        sub: turn.cristalTrace === 'not-called' ? 'Copilot only' : 'Trace match: ' + (turn.traceMatch ?? 'Not matched') },
      { key: 'feedback', label: 'Feedback', value: turn.feedback == null ? 'Not rated' : turn.feedback === 'up' ? 'Thumbs up' : 'Thumbs down',
        sub: turn.trustScore != null ? 'Trust score ' + fmtPct(turn.trustScore) : 'Not quality-checked' },
    ] : [],
    questionCaption: turn ? `Question ${turnNo} of ${turns.length} · ${fmtWhen(turn.time).split(', ')[1]}` : '',
    question: turn?.question ?? null,
    answer: turn?.answer ?? null,

    // flow
    flowLoading: flow.isPending && !!turnId, flowError: flow.error ? 'Couldn’t load the steps for this question.' : '',
    flowHead: turn ? `${spans.length} steps · ${fmtWait(turn.waitSeconds)}` : '',
    flowSub: turn ? `Trace ${turn.turnId}` + (turn.cristalTrace === 'linked' ? ` · Cristal trace ${turn.cristalTraceId}` : turn.cristalTrace === 'missing' ? ' · Cristal trace not found' : '') + ' · select a step to see its details' : '',
    spans: spans.map((x, i) => ({
      index: i, name: x.name, depth: x.depth, source: x.source, duration: fmtMs(x.durationMs),
      status: x.status, left: (x.startMs / T) * 100, width: Math.max(0.6, (x.durationMs / T) * 100),
      selected: i === spanIndex, select: () => st.selectSpan(turnId!, i),
    })),

    // step
    span: span && {
      name: span.name, error: span.error,
      input: span.input == null ? null : span.input || '—',
      output: span.output == null ? null : span.output || (span.error ? 'No output (see the error)' : '—'),
      attributes: [
        ['Source', span.source === 'Cristal' ? 'Cristal (Databricks MLflow trace)' : 'Copilot (App Insights)'],
        ['Type', span.kind], ['Status', span.status], ['Started', '+' + fmtMs(span.startMs) + ' from start'], ['Duration', fmtMs(span.durationMs)],
        ['Model', span.model || '—'], ['Input tokens', span.tokensIn ? span.tokensIn.toLocaleString('en-GB') : '—'],
        ['Output tokens', span.tokensOut ? span.tokensOut.toLocaleString('en-GB') : '—'], ['Estimated cost', span.cost ? '$' + span.cost.toFixed(4) : '—'],
        ['Trace ID', span.traceId], ['Span ID', span.spanId],
      ] as [string, string][],
    },
  };
}

/** The first error message in the flow, for the Outcome line. */
const flowError = (spans: FlowSpan[]) => spans.find(x => x.status === 'ERROR' && x.error)?.error?.split('\n')[0].slice(0, 80) ?? 'Failed';
