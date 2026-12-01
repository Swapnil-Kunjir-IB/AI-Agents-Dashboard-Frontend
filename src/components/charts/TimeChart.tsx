import { Area, Bar, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ChartRow, ReleaseMarker } from '@/lib/chartData';
import { chartColors, chartStyle } from '@/theme/chartColors';
import { ChartTooltipBox } from './ChartTooltip';

export interface TimeSeriesDef {
  key: string;
  name: string;
  color: string;
  /** 'area' is a line with a light fill under it (the v2 look for single-series charts). */
  kind: 'line' | 'area' | 'dashed' | 'bar';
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
  rows, series, yFormat, tooltip, yDomain = [0, 'auto'], allowDecimals = false, target, releases = [], shadeWeekends = false, height = 200,
}: TimeChartProps) {
  // Weekend bands: one shaded area per run of Saturday–Sunday buckets, drawn under the series.
  const weekends: { x1: string; x2: string }[] = [];
  if (shadeWeekends) rows.forEach((r, i) => {
    if (!r.weekend) return;
    if (i > 0 && rows[i - 1].weekend) weekends[weekends.length - 1].x2 = r.x;
    else weekends.push({ x1: r.x, x2: r.x });
  });
  const ticks = rows.filter(r => r.showTick).map(r => r.x);
  const tickLabel = (x: string) => rows.find(r => r.x === x)?.tick ?? '';
  const lines = (row: ChartRow) =>
    tooltip ? tooltip(row) : series.map(s => `${s.name}: ${row[s.key] == null ? 'no data' : yFormat(Number(row[s.key]))}`);

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }} barCategoryGap={shadeWeekends ? 0 : '20%'}>
          <CartesianGrid {...chartStyle.gridProps} />
          {weekends.map(b => <ReferenceArea key={b.x1} yAxisId="v" x1={b.x1} x2={b.x2} fill={chartColors.weekend} fillOpacity={1} stroke="none" ifOverflow="extendDomain" />)}
          <XAxis dataKey="x" scale={shadeWeekends ? 'band' : 'auto'} ticks={ticks} tickFormatter={tickLabel} tick={chartStyle.axisTick} tickLine={false} axisLine={{ stroke: chartColors.grid }} interval="preserveStart" minTickGap={14} />
          <YAxis yAxisId="v" domain={yDomain} allowDecimals={allowDecimals} tickFormatter={yFormat} tick={chartStyle.axisTick} tickLine={false} axisLine={false} width={48} />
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
            ) : s.kind === 'area' ? (
              <Area key={s.key} yAxisId="v" dataKey={s.key} name={s.name} type="linear" stroke={s.color} strokeWidth={2} fill={s.color} fillOpacity={0.08}
                dot={false} activeDot={{ r: 4, stroke: chartColors.surface, strokeWidth: 2 }} connectNulls isAnimationActive={false} />
            ) : (
              <Line key={s.key} yAxisId="v" dataKey={s.key} name={s.name} type="linear" stroke={s.color} strokeWidth={2}
                strokeDasharray={s.kind === 'dashed' ? '6 4' : undefined} dot={false} activeDot={{ r: 4 }} connectNulls isAnimationActive={false} />
            ),
          )}
          {/* Markers last so they sit on top of bars; labels inside the plot, top left of the line. */}
          {releases.map(r => (
            <ReferenceLine key={r.label + r.x} yAxisId="v" x={r.x} stroke={chartColors.releaseMarker} strokeDasharray="3 3" strokeWidth={1}
              label={{ value: r.label.replace('Copilot agent', 'Copilot'), position: 'insideTopLeft', fontSize: 11, fontWeight: 600, fill: chartColors.releaseText }} />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
