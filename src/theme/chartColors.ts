/**
 * Colours for Recharts. Recharts takes colour strings, not Tailwind classes, so charts read the
 * CSS variables from tokens.css through this file. Never write a colour inside a chart.
 */
const v = (name: string) => `var(--${name})`;

export const chartColors = {
  /** Default series order for categorical charts. */
  series: [v('chart-1'), v('chart-2'), v('chart-3'), v('chart-4'), v('chart-5')],
  /** Main series (blue), matching the v2 design. */
  main: v('chart-1'),
  /** Light fill for the "answered" bars. */
  soft: v('chart-5'),
  copilot: v('trace-copilot'),
  cristal: v('chart-1'),
  other: v('chart-3'),
  track: v('chart-track'),
  good: v('good-solid'),
  warn: v('warn-solid'),
  neutral: v('neutral-solid'),
  budget: v('chart-target'),
  target: v('chart-target'),
  bad: v('chart-bad'),
  grid: v('chart-grid'),
  axis: v('chart-axis'),
  weekend: v('chart-weekend'),
  releaseMarker: v('chart-marker'),
  releaseText: v('note'),
  surface: v('card'),
} as const;

/** Shared axis/tooltip styling so every chart looks the same. */
export const chartStyle = {
  axisTick: { fontSize: 11, fill: chartColors.axis },
  gridProps: { stroke: chartColors.grid, vertical: false },
} as const;
