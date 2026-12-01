import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Definition } from './Definition';

export type Trend = 'good' | 'bad' | 'neutral';

export interface FigureVM { key: string; label: string; value: string; sub?: string; trend?: Trend; info?: string; badge?: string; /** Full comparison sentence, on hover. */ title?: string }

export const trendText: Record<Trend, string> = { good: 'text-good', bad: 'text-bad', neutral: 'text-muted-foreground' };

/** Row of headline figures between two thin lines: name (with definition), value, change. */
export function FigureStrip({ items, loading, skeletons = 4 }: { items: FigureVM[]; loading?: boolean; skeletons?: number }) {
  return (
    <div className="grid border-y border-border-subtle [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">
      {loading
        ? Array.from({ length: skeletons }, (_, i) => <div key={i} className="py-3.5 pr-4"><Skeleton className="h-16" /></div>)
        : items.map(k => (
          <div key={k.key} className="py-3.5 pr-4">
            <Definition label={k.label} className="text-caption text-muted-foreground">{k.info}</Definition>
            <div className="text-kpi tabular-nums text-strong">{k.value}</div>
            {k.sub && <div title={k.title} className={cn('text-caption tabular-nums', trendText[k.trend ?? 'neutral'])}>{k.sub}</div>}
            {k.badge && <span className="mt-0.5 inline-block rounded-sm bg-warn-bg px-1.5 text-[10.5px] font-semibold text-warn">{k.badge}</span>}
          </div>
        ))}
    </div>
  );
}

/** "More figures": the remaining figures as a compact table. */
export function FiguresTable({ items }: { items: FigureVM[] }) {
  return (
    <table className="w-full border-collapse text-small">
      <tbody>
        {items.map(k => (
          <tr key={k.key} className="border-t border-border-subtle hover:bg-hover">
            <td className="py-[7px]"><Definition label={k.label}>{k.info}</Definition>
              {k.badge && <span className="ml-1.5 rounded-sm bg-warn-bg px-1.5 text-[10.5px] font-semibold text-warn">{k.badge}</span>}</td>
            <td className="px-2 py-[7px] text-right font-semibold whitespace-nowrap tabular-nums text-strong">{k.value}</td>
            <td title={k.title} className={cn('py-[7px] text-right text-caption whitespace-nowrap tabular-nums', trendText[k.trend ?? 'neutral'])}>{k.sub}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
