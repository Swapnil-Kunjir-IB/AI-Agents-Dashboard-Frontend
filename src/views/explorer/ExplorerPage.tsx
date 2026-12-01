import { SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { BlockTitle, ChipMenu, PanelNote, SegmentedControl, SideRail, StatusDot, toneText } from '@/components/common';
import { cn } from '@/lib/utils';
import { useExplorerVM } from '@/viewmodels/explorer/useExplorerVM';
import { DrillBanner } from '@/views/layout/DrillBanner';

const Restricted = () => <span className="text-muted-foreground italic">Restricted</span>;
const Loading = ({ n = 4, h = 'h-14' }: { n?: number; h?: string }) => <div className="flex flex-col gap-2">{Array.from({ length: n }, (_, i) => <Skeleton key={i} className={h} />)}</div>;
const ErrorLine = ({ text }: { text: string }) => <p className="text-small text-bad">{text}</p>;
const pre = 'm-0 mb-3 rounded-md border bg-accent p-2.5 font-mono text-caption whitespace-pre-wrap [overflow-wrap:anywhere] text-strong';

/** Conversation explorer: the list on the left; the selected conversation, its question, flow and step on the right. */
export function ExplorerPage() {
  const vm = useExplorerVM();

  return (
    <div className="flex flex-col items-start gap-6 lg:flex-row">
      <SideRail lede={vm.lede ? <><b>{vm.lede.total}</b> conversation{vm.lede.total === 1 ? '' : 's'} {vm.periodPhrase}{vm.lede.problems ? <>, <b>{vm.lede.problems}</b> with a problem</> : null}.</> : <Skeleton className="h-12" />}>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input className="rounded-full pl-8.5" value={vm.search} onChange={e => vm.setSearch(e.target.value)}
            placeholder="Search person, question, conversation or trace ID…" aria-label="Search conversations" />
        </div>
        <div className="mt-1 mb-1.5 flex flex-wrap gap-2">
          {vm.filterMenus.map(f => <ChipMenu key={f.key} value={f.value} options={f.options} onChange={v => vm.setFilter(f.key, v)} />)}
        </div>

        {vm.listError ? <ErrorLine text={vm.listError} /> : vm.listLoading ? <Loading n={6} h="h-16" /> : (
          <div role="tablist" aria-label="Conversations" aria-orientation="vertical" className="flex max-h-[calc(100vh-120px)] min-h-[420px] flex-col gap-1.5 overflow-auto p-0.5">
            {vm.noResults && <p className="px-1 py-6 text-small text-muted-foreground">No conversations match. Try clearing the search or filters.</p>}
            {vm.conversations.map(c => (
              <button
                key={c.id} type="button" role="tab" aria-selected={c.selected} tabIndex={c.selected ? 0 : -1} onClick={c.select}
                className={cn('grid w-full shrink-0 cursor-pointer grid-cols-[10px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-lg border border-transparent px-3.5 py-3 text-left outline-none',
                  'hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring', c.selected && 'border-border-selected bg-card hover:bg-card')}
              >
                <StatusDot tone={c.problems ? 'bad' : 'neutral'} />
                <span className="font-semibold text-strong">{c.person}</span>
                <span className="text-right text-caption tabular-nums text-muted-foreground">{c.when}</span>
                <span />
                <span className="text-caption text-muted-foreground">{c.meta}</span>
                <span className={cn('text-right text-caption', c.problems ? 'text-bad' : 'text-muted-foreground')}>{c.problems || c.id}</span>
              </button>
            ))}
            {vm.hasMore && <Button variant="outline" size="xs" className="mx-3.5 mt-1" onClick={vm.loadMore} disabled={vm.loadingMore}>{vm.loadingMore ? 'Loading…' : 'Load 50 more'}</Button>}
          </div>
        )}
        {vm.shownText && <div className="mx-3.5 mt-1.5 text-caption text-muted-foreground">{vm.shownText}</div>}
      </SideRail>

      <section role="tabpanel" aria-label={vm.conv ? vm.conv.meta : 'Conversation'} className="flex min-w-0 flex-1 flex-col gap-6 rounded-[10px] border bg-card p-4 sm:p-6">
        <DrillBanner page="explorer" />
        {vm.detailError ? <ErrorLine text={vm.detailError} /> : vm.detailLoading ? <Loading /> : !vm.conv ? (
          <p className="py-6 text-small text-muted-foreground">Nothing to show. Clear the search or filters on the left.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
              <div className="min-w-0 flex-[1_1_320px]">
                <h2 className="text-section-title text-strong">{vm.conv.person} <span className="text-body font-normal text-muted-foreground">{vm.conv.email}</span></h2>
                <div className="text-muted-foreground">{vm.conv.meta}</div>
              </div>
              {vm.turnOptions.length > 0 && <SegmentedControl label="Question" value={vm.turnId} options={vm.turnOptions} onChange={vm.selectTurn} />}
            </div>

            <div className="grid border-y border-border-subtle [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">
              {vm.figures.map(f => (
                <div key={f.key} className="py-3.5 pr-4">
                  <div className="text-caption text-muted-foreground">{f.label}</div>
                  <div className={cn('text-kpi tabular-nums', 'tone' in f && f.tone ? toneText[f.tone] : 'text-strong')}>{f.value}</div>
                  <div className="text-caption [overflow-wrap:anywhere] text-muted-foreground">{f.sub}</div>
                </div>
              ))}
            </div>

            <div>
              <BlockTitle title={vm.questionCaption} />
              <div className="my-1.5 rounded-lg bg-muted px-2.5 py-2 text-small font-medium text-strong">{vm.question ?? <Restricted />}</div>
              <div className="text-small text-regular">{vm.answer ?? <Restricted />}</div>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-end justify-between gap-3 text-caption text-muted-foreground">
                <span className="text-[12.5px] font-semibold text-strong">End-to-end flow</span><span>{vm.flowHead}</span>
              </div>
              <div className="-mt-0.5 mb-2.5 text-caption [overflow-wrap:anywhere] text-muted-foreground">{vm.flowSub}</div>
              {vm.flowError ? <ErrorLine text={vm.flowError} /> : vm.flowLoading ? <Loading n={6} h="h-6" /> : (
                <div className="overflow-x-auto">
                  <div className="min-w-[560px]">
                    <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_64px] gap-2 border-b border-border-subtle px-2 pb-1.5 text-[11px] text-muted-foreground">
                      <span>Step</span><span>Timeline</span><span className="text-right">Time</span>
                    </div>
                    <div role="listbox" aria-label="Steps" className="mt-1 flex flex-col">
                      {vm.spans.map(x => (
                        <button key={x.index} type="button" role="option" aria-selected={x.selected} onClick={x.select}
                          className={cn('grid w-full cursor-pointer grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_64px] items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            x.selected ? 'bg-good-bg' : 'hover:bg-hover')}>
                          <span className="min-w-0 truncate" style={{ paddingLeft: x.depth * 12 }}>
                            <span className={cn('rounded-xs px-1.5 text-[10px] font-bold', x.source === 'Cristal' ? 'bg-source-cristal-bg text-source-cristal' : 'bg-source-copilot-bg text-source-copilot')}>{x.source}</span>{' '}
                            {x.name}{x.status !== 'OK' && <span className="font-bold text-bad"> ⚠</span>}
                          </span>
                          <span className="relative block h-3.5 rounded-xs bg-border-subtle" aria-hidden="true">
                            <span className={cn('absolute top-0.5 bottom-0.5 rounded-xs',
                              x.status === 'ERROR' ? 'bg-trace-error' : x.status === 'UNKNOWN' ? 'bg-[repeating-linear-gradient(45deg,var(--trace-unknown)_0_4px,var(--card)_4px_8px)]' : x.source === 'Cristal' ? 'bg-trace-cristal' : 'bg-trace-copilot')}
                              style={{ left: x.left + '%', width: x.width + '%' }} />
                          </span>
                          <span className="text-right text-regular">{x.duration}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-caption text-muted-foreground">
                <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-xs bg-trace-copilot" />Copilot</span>
                <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-xs bg-trace-cristal" />Cristal</span>
                <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-xs bg-trace-error" />Error</span>
                <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-xs border border-trace-unknown bg-[repeating-linear-gradient(45deg,var(--trace-unknown)_0_3px,var(--card)_3px_6px)]" />Missing</span>
              </div>
            </div>

            {vm.span && (
              <div className="grid gap-8 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
                <div>
                  <BlockTitle title={'Step · ' + vm.span.name} />
                  {vm.span.error && <div className="mb-2.5 rounded-md bg-bad-bg px-3 py-2 text-[12.5px] [overflow-wrap:anywhere] text-bad"><b>Error</b><br />{vm.span.error}</div>}
                  <table className="w-full border-collapse text-small tabular-nums">
                    <tbody>
                      {vm.span.attributes.map(([k, v]) => (
                        <tr key={k} className="border-t border-border-subtle">
                          <td className="w-[42%] py-2 pr-2 align-top text-muted-foreground">{k}</td>
                          <td className="py-2 align-top [overflow-wrap:anywhere] text-strong">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div>
                  <BlockTitle title="Inputs and outputs" />
                  <span className="mb-1 block text-caption text-muted-foreground">Input</span>
                  <pre className={pre}>{vm.span.input ?? 'Restricted for your role'}</pre>
                  <span className="mb-1 block text-caption text-muted-foreground">Output</span>
                  <pre className={pre}>{vm.span.output ?? 'Restricted for your role'}</pre>
                </div>
              </div>
            )}

            <PanelNote>Question text, SQL and inputs/outputs should only be visible to people with permission.</PanelNote>
          </>
        )}
      </section>
    </div>
  );
}
