import { Skeleton } from '@/components/ui/skeleton';
import { StatBox, type Trend } from './StatBox';

export interface KpiItem { key: string; label: string; value: string; sub?: string; trend?: Trend; info?: string; badge?: string }

/** Row of figure cards that wraps to fit the screen. */
export function KpiGrid({ items, loading, skeletons = 3 }: { items: KpiItem[]; loading?: boolean; skeletons?: number }) {
  return (
    <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
      {loading
        ? Array.from({ length: skeletons }, (_, i) => <Skeleton key={i} className="h-[110px]" />)
        : items.map(k => <StatBox key={k.key} className="min-h-[110px]" label={k.label} value={k.value} sub={k.sub} trend={k.trend} info={k.info} badge={k.badge} />)}
    </div>
  );
}
