import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ChartRow, ReleaseMarker } from '@/lib/chartData';
import { chartColors, chartStyle } from '@/theme/chartColors';
import { ChartTooltipBox } from './ChartTooltip';

export interface TimeSeriesDef {
  key: string;
  name: string;
  color: string;
  kind: 'line' | 'dashed' | 'bar';
  /** Bars with the same stackId are stacked. */
  stackId?: string;
}

interface TimeChartProps {
  rows: ChartRow[];
  series: TimeSeriesDef[];
  yFormat: (v: number) => string;
  /** Tooltip lines for one bucket. Defaults to "<name>: <value>" per series. */
  tooltip?: (row: ChartRow) => string[];
  yDomain?: [number | 'auto', number | 'auto'];
  allowDecimals?: boolean;
  target?: { value: number; label: string };
  releases?: ReleaseMarker[];
  /** Shade Saturdays and Sundays (daily line charts). */
  shadeWeekends?: boolean;
  height?: number;
}

/** Line and/or bar chart over time, with optional target line, weekend shading and agent update markers. */
export function TimeChart({
  rows, series, yFormat, tooltip, yDomain = [0, 'auto'], allowDecimals = false, target, releases = [], shadeWeekends = false, height = 220,
}: TimeChartProps) {
  const data = shadeWeekends ? rows.map(r => ({ ...r, __weekend: r.weekend ? 1 : 0 })) : rows;
  const ticks = rows.filter(r => r.showTick).map(r => r.x);
  const tickLabel = (x: string) => rows.find(r => r.x === x)?.tick ?? '';
  const lines = (row: ChartRow) =>
    tooltip ? tooltip(row) : series.map(s => `${s.name}: ${row[s.key] == null ? 'no data' : yFormat(Number(row[s.key]))}`);

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: releases.length ? 22 : 8, right: 36, bottom: 0, left: 0 }} barCategoryGap={shadeWeekends ? 0 : '20%'}>
          <CartesianGrid {...chartStyle.gridProps} />
          <XAxis dataKey="x" ticks={ticks} tickFormatter={tickLabel} tick={chartStyle.axisTick} tickLine={false} axisLine={{ stroke: chartColors.grid }} interval="preserveStart" minTickGap={14} />
          <YAxis yAxisId="v" domain={yDomain} allowDecimals={allowDecimals} tickFormatter={yFormat} tick={chartStyle.axisTick} tickLine={false} axisLine={false} width={48} />
          {shadeWeekends && <YAxis yAxisId="bg" orientation="right" hide domain={[0, 1]} />}
          {shadeWeekends && <Bar yAxisId="bg" dataKey="__weekend" fill={chartColors.weekend} isAnimationActive={false} legendType="none" tooltipType="none" />}
          <Tooltip
            cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as ChartRow | undefined;
              return active && row ? <ChartTooltipBox title={row.title} lines={lines(row)} /> : null;
            }}
          />
          {target && (
            <ReferenceLine yAxisId="v" y={target.value} stroke={chartColors.target} strokeDasharray="6 4"
              label={{ value: target.label, position: 'insideTopRight', fontSize: 11, fill: chartColors.axis }} />
          )}
          {series.map(s =>
            s.kind === 'bar' ? (
              <Bar key={s.key} yAxisId="v" dataKey={s.key} name={s.name} stackId={s.stackId} fill={s.color} maxBarSize={28} isAnimationActive={false} />
            ) : (
              <Line key={s.key} yAxisId="v" dataKey={s.key} name={s.name} type="monotone" stroke={s.color} strokeWidth={2.5}
                strokeDasharray={s.kind === 'dashed' ? '6 4' : undefined} dot={false} activeDot={{ r: 4 }} connectNulls isAnimationActive={false} />
            ),
          )}
          {/* Markers last so they sit on top of bars. */}
          {releases.map(r => (
            <ReferenceLine key={r.label + r.x} yAxisId="v" x={r.x} stroke={chartColors.releaseMarker} strokeDasharray="2 3" strokeWidth={2}
              label={{ value: r.label, position: 'top', fontSize: 11, fill: chartColors.releaseMarker }} />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
