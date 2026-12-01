import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BreakdownItem } from '@/models';
import { chartColors, chartStyle } from '@/theme/chartColors';
import { ChartTooltipBox } from './ChartTooltip';

interface BarListProps {
  items: BreakdownItem[];
  format: (v: number) => string;
  /** Tooltip text per row (definitions, cost splits). */
  describe?: (item: BreakdownItem) => string | undefined;
  /** Makes each bar selectable (drill-down). */
  onSelect?: (item: BreakdownItem) => void;
  color?: string;
  emptyText?: string;
}

/**
 * Horizontal bar chart. When selectable, a keyboard-reachable list of the same rows sits under it
 * so drill-downs don't depend on a mouse.
 */
export function BarList({ items, format, describe, onSelect, color = chartColors.series[0], emptyText = 'Nothing in this period' }: BarListProps) {
  if (!items.length) return <div className="py-8 text-center text-small text-muted-foreground">{emptyText}</div>;
  const height = Math.max(120, items.length * 38 + 16);
  const longest = Math.max(...items.map(i => i.label.length));

  return (
    <>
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
                const lines = [format(it.value), describe?.(it), onSelect ? 'Select to see these questions' : undefined].filter((l): l is string => !!l);
                return <ChartTooltipBox title={it.label} lines={lines} />;
              }}
            />
            <Bar dataKey="value" radius={[0, 3, 3, 0]} maxBarSize={22} isAnimationActive={false}
              label={{ position: 'right', fontSize: 12, fill: chartColors.axis, formatter: (v: unknown) => format(Number(v)) }}
              onClick={onSelect ? (d: unknown) => onSelect((d as { payload: BreakdownItem }).payload) : undefined}
              style={onSelect ? { cursor: 'pointer' } : undefined}
            >
              {items.map(it => <Cell key={it.label} fill={color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {onSelect && (
        <ul className="sr-only">
          {items.map(it => <li key={it.label}><button type="button" onClick={() => onSelect(it)}>{`${it.label}: ${format(it.value)}. Open these questions`}</button></li>)}
        </ul>
      )}
    </>
  );
}
