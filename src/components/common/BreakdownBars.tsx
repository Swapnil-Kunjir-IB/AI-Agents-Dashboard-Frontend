import type { BreakdownItem } from '@/models';
import { cn } from '@/lib/utils';

interface BreakdownBarsProps {
  items: BreakdownItem[];
  format: (v: number) => string;
  /** Tooltip per row (definitions, cost splits). */
  describe?: (item: BreakdownItem) => string | undefined;
  /** Makes each row a button (drill-down). */
  onSelect?: (item: BreakdownItem) => void;
  tone?: 'good' | 'bad';
  emptyText?: string;
}

/** Ranked list with a bar per row: label, bar, value. Rows are real buttons when selectable. */
export function BreakdownBars({ items, format, describe, onSelect, tone = 'good', emptyText = 'Nothing in this period' }: BreakdownBarsProps) {
  if (!items.length) return <div className="py-4 text-small text-muted-foreground">{emptyText}</div>;
  const max = Math.max(...items.map(i => i.value), 1);
  const row = 'grid w-full grid-cols-[minmax(0,170px)_minmax(0,1fr)_56px] items-center gap-2.5 text-left text-small';
  return (
    <div className="flex flex-col gap-2">
      {items.map(it => {
        const inner = (
          <>
            <span className={cn(onSelect && 'group-hover:text-link group-hover:underline')}>{it.label}</span>
            <span className="h-2.5 rounded-xs bg-border-subtle">
              <span className={cn('block h-full rounded-xs', tone === 'bad' ? 'bg-bad-solid' : 'bg-good-solid')} style={{ width: `${(it.value / max) * 100}%` }} />
            </span>
            <span className="text-right font-semibold tabular-nums text-strong">{format(it.value)}</span>
          </>
        );
        const title = describe?.(it);
        return onSelect
          ? <button key={it.label} type="button" title={title} onClick={() => onSelect(it)}
              className={cn(row, 'group cursor-pointer rounded-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring')}>{inner}</button>
          : <div key={it.label} title={title} className={row}>{inner}</div>;
      })}
    </div>
  );
}
