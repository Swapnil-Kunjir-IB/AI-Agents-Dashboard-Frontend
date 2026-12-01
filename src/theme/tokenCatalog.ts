/** Names of the tokens in tokens.css / index.css, for the Style guide page. Keep in step with tokens.css. */

export const paletteTokens = [
  'ink-900', 'ink-700', 'ink-500', 'ink-300', 'navy-700', 'teal-600', 'teal-500', 'teal-50', 'link', 'link-hover',
  'copper-500', 'copper-300', 'copper-800', 'copper-50', 'slate-500', 'red-500', 'red-800', 'red-50', 'green-800', 'green-50', 'amber-800', 'amber-50',
  'violet-500', 'violet-800', 'violet-50', 'grey-50', 'grey-100', 'grey-200', 'grey-300', 'grey-400', 'white',
].map(n => ({ name: n, cssVar: `--palette-${n}` }));

export const semanticTokens: { name: string; cssVar: string; use: string }[] = [
  { name: 'background', cssVar: '--background', use: 'Page background' },
  { name: 'card', cssVar: '--card', use: 'Cards, filter bar, header' },
  { name: 'foreground / strong', cssVar: '--foreground', use: 'Titles and figures' },
  { name: 'regular', cssVar: '--text-body', use: 'Labels and body text' },
  { name: 'muted-foreground', cssVar: '--muted-foreground', use: 'Hints, questions under titles, axis labels' },
  { name: 'primary', cssVar: '--primary', use: 'Selected states, primary buttons, active tab' },
  { name: 'accent', cssVar: '--accent', use: 'Selected option in a list' },
  { name: 'border', cssVar: '--border', use: 'Card borders' },
  { name: 'input', cssVar: '--input', use: 'Control borders' },
  { name: 'ring', cssVar: '--ring', use: 'Keyboard focus' },
  { name: 'link', cssVar: '--link', use: 'Links' },
  { name: 'good / good-bg', cssVar: '--good', use: 'Change in the right direction' },
  { name: 'bad / bad-bg', cssVar: '--bad', use: 'Change in the wrong direction, failures' },
  { name: 'warn / warn-bg', cssVar: '--warn', use: 'Needs attention' },
  { name: 'note / note-bg', cssVar: '--note', use: 'Version notes, agent updates, drill-down origin' },
  { name: 'source-copilot / -bg', cssVar: '--source-copilot-bg', use: 'Copilot badge on trace steps' },
  { name: 'source-cristal / -bg', cssVar: '--source-cristal-bg', use: 'Cristal badge on trace steps' },
  { name: 'trace-copilot', cssVar: '--trace-copilot', use: 'Copilot step bar in the end-to-end flow' },
  { name: 'trace-cristal', cssVar: '--trace-cristal', use: 'Cristal step bar in the end-to-end flow' },
  { name: 'trace-error', cssVar: '--trace-error', use: 'Failed step bar' },
  { name: 'trace-unknown', cssVar: '--trace-unknown', use: 'Missing trace (hatched)' },
];

export const chartTokens = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-bad', 'chart-grid', 'chart-axis', 'chart-weekend', 'chart-marker', 'chart-target']
  .map(n => ({ name: n, cssVar: `--${n}` }));

export const typeScale = [
  { cls: 'text-page-title', use: 'Page title (24 px, bold)' },
  { cls: 'text-section-title', use: 'Section title (18 px, semibold)' },
  { cls: 'text-card-title', use: 'Chart / card title (14 px, semibold)' },
  { cls: 'text-kpi', use: 'Figure on a KPI card (26 px, bold)' },
  { cls: 'text-body', use: 'Body text (14 px)' },
  { cls: 'text-small', use: 'Controls, table cells (13 px)' },
  { cls: 'text-caption', use: 'Labels, comparison lines, legends (12 px)' },
] as const;
