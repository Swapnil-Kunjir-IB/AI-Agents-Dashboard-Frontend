/**
 * Colours for Recharts. Recharts takes colour strings, not Tailwind classes, so charts read the
 * CSS variables from tokens.css through this file. Never write a colour inside a chart.
 */
const v = (name: string) => `var(--${name})`;

export const chartColors = {
  /** Default series order for categorical charts. */
  series: [v('chart-1'), v('chart-2'), v('chart-3'), v('chart-4'), v('chart-5')],
  copilot: v('chart-2'),
  cristal: v('chart-1'),
  other: v('chart-4'),
  budget: v('chart-target'),
  target: v('chart-target'),
  bad: v('chart-bad'),
  grid: v('chart-grid'),
  axis: v('chart-axis'),
  weekend: v('chart-weekend'),
  releaseMarker: v('chart-marker'),
} as const;

/** Shared axis/tooltip styling so every chart looks the same. */
export const chartStyle = {
  axisTick: { fontSize: 12, fill: chartColors.axis },
  gridProps: { stroke: chartColors.grid, strokeDasharray: '3 3', vertical: false },
} as const;
