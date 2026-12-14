import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { InfoTip, SectionCard } from '@/components/common';
import { cn } from '@/lib/utils';
import { useExecSummaryVM } from '@/viewmodels/executive/useExecSummaryVM';

const TREND_CLASS = { good: 'text-good', bad: 'text-bad', neutral: 'text-muted-foreground' } as const;

/** Top of the Executive summary: At a glance cards, then Going well and Needs attention as titled cards. */
export function SummaryCard() {
  const vm = useExecSummaryVM();
  if (vm.error) {
    return (
      <SectionCard title={vm.title}>
        <div className="flex items-center gap-3 text-small text-bad">{vm.error}<Button variant="outline" size="xs" onClick={() => vm.retry()}>Try again</Button></div>
      </SectionCard>
    );
  }
  return (
    <SectionCard title={vm.title}>
      <h3 className="text-card-title text-strong">At a glance</h3>
      <p className="mb-2 text-small text-muted-foreground">The five headline figures, each with its target and the change on the previous period.</p>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
        {vm.loading
          ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-[150px]" />)
          : vm.tiles.map(t => (
            <div key={t.id} className={cn('flex flex-col rounded-md border p-3', t.unavailable ? 'border-dashed border-warn/60 bg-warn-bg' : 'border-border-subtle bg-muted')}>
              <div className="flex items-start justify-between gap-2">
                <a href={t.href} className="text-small font-medium text-body no-underline hover:underline">{t.area}</a>
                <InfoTip label={t.area}>{t.info}</InfoTip>
              </div>
              <div className="mt-1 text-kpi text-strong">{t.value}</div>
              <div className="text-caption text-muted-foreground">{t.caption}</div>
              <div className="mt-2 flex flex-col gap-0.5 text-caption">
                {t.target && <span className={cn('font-semibold', t.unavailable ? 'text-warn' : 'text-strong')}>{t.target}</span>}
                {t.change && <span className={TREND_CLASS[t.trend]}>{t.change}</span>}
              </div>
              {t.status && <div className="mt-auto pt-2"><Badge variant={t.variant}>{t.status}</Badge></div>}
            </div>
          ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <SummaryList tone="good" title="Going well" sub="Other figures that improved on the previous period"
          items={vm.goingWell} empty="No clear improvements on the previous period." loading={vm.loading} />
        <SummaryList tone="bad" title="Needs attention" sub="Problems in this period worth looking into, and figures that got worse"
          items={vm.needsAttention} empty="Nothing needs attention in this period." loading={vm.loading} />
      </div>
    </SectionCard>
  );
}

function SummaryList({ tone, title, sub, items, empty, loading }: { tone: 'good' | 'bad'; title: string; sub: string; items: string[]; empty: string; loading: boolean }) {
  return (
    <div className={cn('rounded-md border px-3.5 py-3', tone === 'good' ? 'border-good/30 bg-good-bg' : 'border-bad/30 bg-bad-bg')}>
      <h3 className={cn('text-card-title', tone === 'good' ? 'text-good' : 'text-bad')}>{title}</h3>
      <p className="text-caption text-muted-foreground">{sub}</p>
      {loading ? <Skeleton className="mt-2 h-12" /> : items.length
        ? <ul className="mt-1.5 list-disc pl-5 text-small text-body">{items.map(t => <li key={t}>{t}</li>)}</ul>
        : <p className="mt-1.5 text-small text-muted-foreground">{empty}</p>}
    </div>
  );
}
