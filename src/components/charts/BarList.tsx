import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BreakdownItem } from '@/models';
import { cn } from '@/lib/utils';
import { chartColors, chartStyle } from '@/theme/chartColors';
import { ChartTooltipBox } from './ChartTooltip';

interface BarListProps {
  items: BreakdownItem[];
  format: (v: number) => string;
  /** Tooltip text per row (definitions, cost splits). */
  describe?: (item: BreakdownItem) => string | undefined;
  /** Makes each row a link (drill-down). */
  onSelect?: (item: BreakdownItem) => void;
  color?: string;
  emptyText?: string;
}

/**
 * Ranked list with one bar per row. When selectable (drill-down), every row is its own link:
 * label, bar and value together are one button that opens the matching list.
 * Read-only lists stay a chart with hover tooltips.
 */
export function BarList({ items, format, describe, onSelect, color = chartColors.series[0], emptyText = 'Nothing in this period' }: BarListProps) {
  if (!items.length) return <div className="py-8 text-center text-small text-muted-foreground">{emptyText}</div>;
  if (onSelect) return <LinkRows items={items} format={format} describe={describe} onSelect={onSelect} color={color} />;

  const height = Math.max(120, items.length * 38 + 16);
  const longest = Math.max(...items.map(i => i.label.length));
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 4, right: 64, bottom: 4, left: 4 }}>
          <XAxis type="number" hide domain={[0, 'dataMax']} />
          <YAxis type="category" dataKey="label" width={Math.min(260, Math.max(110, longest * 6.6))} tick={chartStyle.axisTick} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: chartColors.weekend }}
            content={({ active, payload }) => {
              const it = payload?.[0]?.payload as BreakdownItem | undefined;
              if (!active || !it) return null;
              const lines = [format(it.value), describe?.(it)].filter((l): l is string => !!l);
              return <ChartTooltipBox title={it.label} lines={lines} />;
            }}
          />
          <Bar dataKey="value" radius={[0, 3, 3, 0]} maxBarSize={22} isAnimationActive={false}
            label={{ position: 'right', fontSize: 12, fill: chartColors.axis, formatter: (v: unknown) => format(Number(v)) }}>
            {items.map(it => <Cell key={it.label} fill={color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface LinkRowsProps {
  items: BreakdownItem[];
  format: (v: number) => string;
  describe?: (item: BreakdownItem) => string | undefined;
  onSelect: (item: BreakdownItem) => void;
  color: string;
}

/** One button per row: the label reads as a link, the whole row is clickable and keyboard-reachable. */
function LinkRows({ items, format, describe, onSelect, color }: LinkRowsProps) {
  const max = Math.max(...items.map(i => i.value), 1);
  return (
    <div className="flex flex-col gap-1 py-1">
      {items.map(it => {
        const hint = describe?.(it);
        return (
          <button key={it.label} type="button" onClick={() => onSelect(it)}
            title={[hint, 'Select to see these questions'].filter(Boolean).join(' · ')}
            aria-label={`${it.label}: ${format(it.value)}. Open these questions`}
            className={cn(
              'group grid w-full cursor-pointer grid-cols-[minmax(0,190px)_minmax(0,1fr)_64px] items-center gap-3 rounded-sm px-1.5 py-1.5 text-left text-small',
              'outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
            )}>
            <span className="truncate text-link group-hover:underline">{it.label}</span>
            <span className="h-2.5 rounded-sm bg-border-subtle">
              <span className="block h-full rounded-sm" style={{ width: `${(it.value / max) * 100}%`, background: color }} />
            </span>
            <span className="text-right font-semibold tabular-nums text-strong">{format(it.value)}</span>
          </button>
        );
      })}
    </div>
  );
}
