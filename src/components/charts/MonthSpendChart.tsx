import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fmtMoney } from '@/lib/format';
import type { MonthSpend } from '@/models';
import { chartColors, chartStyle } from '@/theme/chartColors';
import { ChartTooltipBox } from './ChartTooltip';

interface Row { day: number; actual: number | null; forecast: number | null }

/** Spend accumulated through the month, the forecast to month end and the budget line (cloud-billing style). */
export function MonthSpendChart({ month, monthLabel, height = 220 }: { month: MonthSpend; monthLabel: string; height?: number }) {
  const rows: Row[] = [];
  let run = 0;
  for (let d = 1; d <= month.daysInMonth; d++) {
    if (d <= month.throughDay) {
      run += month.daily[d - 1] ?? 0;
      rows.push({ day: d, actual: run, forecast: d === month.throughDay ? run : null });
    } else {
      rows.push({ day: d, actual: null, forecast: run + month.forecastDaily * (d - month.throughDay) });
    }
  }
  const top = Math.max(month.budget, rows[rows.length - 1].forecast ?? run) * 1.1;

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid {...chartStyle.gridProps} />
          <XAxis dataKey="day" ticks={[1, 8, 15, 22, month.daysInMonth]} tickFormatter={d => `${d} ${monthLabel}`} tick={chartStyle.axisTick} tickLine={false} axisLine={{ stroke: chartColors.grid }} />
          <YAxis domain={[0, top]} tickFormatter={v => '$' + Number(v).toFixed(0)} tick={chartStyle.axisTick} tickLine={false} axisLine={false} width={44} />
          <Tooltip
            cursor={{ fill: chartColors.weekend }}
            content={({ active, payload }) => {
              const r = payload?.[0]?.payload as Row | undefined;
              if (!active || !r) return null;
              const lines = r.actual != null ? ['Spent so far: ' + fmtMoney(r.actual)] : ['Forecast: ' + fmtMoney(r.forecast ?? 0)];
              return <ChartTooltipBox title={`${r.day} ${monthLabel}`} lines={[...lines, 'Budget: ' + fmtMoney(month.budget)]} />;
            }}
          />
          <ReferenceLine y={month.budget} stroke={chartColors.budget} strokeDasharray="6 4"
            label={{ value: 'Budget ' + fmtMoney(month.budget), position: 'insideTopLeft', fontSize: 11, fill: chartColors.axis }} />
          <Bar dataKey="actual" name="Spent so far" fill={chartColors.cristal} maxBarSize={14} isAnimationActive={false} />
          <Line dataKey="forecast" name="Forecast" stroke={chartColors.cristal} strokeDasharray="6 4" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
