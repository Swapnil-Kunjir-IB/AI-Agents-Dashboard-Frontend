/** Names of the tokens in tokens.css / index.css, for the Style guide page. Keep in step with tokens.css. */

export const paletteTokens = [
  'ink-900', 'ink-700', 'ink-500', 'ink-300',
  'stone-50', 'stone-75', 'stone-100', 'stone-150', 'stone-200', 'stone-300', 'stone-400', 'stone-500', 'stone-600',
  'blue-800', 'blue-700', 'blue-600', 'blue-400', 'blue-200', 'blue-50',
  'orange-800', 'orange-600', 'orange-50', 'amber-800', 'amber-600', 'amber-50',
  'ochre-800', 'ochre-500', 'ochre-50', 'slate-500', 'slate-200', 'violet-800', 'violet-500', 'violet-50', 'white',
].map(n => ({ name: n, cssVar: `--palette-${n}` }));

export const semanticTokens: { name: string; cssVar: string; use: string }[] = [
  { name: 'background', cssVar: '--background', use: 'Page background' },
  { name: 'card', cssVar: '--card', use: 'Header, panels, selected area in the left column' },
  { name: 'foreground / strong', cssVar: '--foreground', use: 'Titles and figures' },
  { name: 'regular', cssVar: '--text-body', use: 'Body text' },
  { name: 'muted-foreground', cssVar: '--muted-foreground', use: 'Hints, questions under titles, labels, axis' },
  { name: 'primary', cssVar: '--primary', use: 'Active tab, selected pill, primary button, tooltips' },
  { name: 'muted', cssVar: '--muted', use: 'Segmented control track, question bubble, remove chips' },
  { name: 'accent', cssVar: '--accent', use: 'Hover in menus, selected Issues list' },
  { name: 'hover', cssVar: '--hover', use: 'Hover on list rows' },
  { name: 'border', cssVar: '--border', use: 'Panel and header borders' },
  { name: 'border-subtle', cssVar: '--border-subtle', use: 'Lines between rows and around figure strips' },
  { name: 'border-selected', cssVar: '--border-selected', use: 'Selected area in the left column' },
  { name: 'input', cssVar: '--input', use: 'Chip, button and input borders' },
  { name: 'ring', cssVar: '--ring', use: 'Keyboard focus' },
  { name: 'link', cssVar: '--link', use: 'Links' },
  { name: 'good / -solid / -bg', cssVar: '--good-solid', use: 'On track, change in the right direction' },
  { name: 'bad / -solid / -bg', cssVar: '--bad-solid', use: 'Needs attention, change in the wrong direction, failures' },
  { name: 'warn / -solid / -bg', cssVar: '--warn-solid', use: 'Watch' },
  { name: 'neutral-solid', cssVar: '--neutral-solid', use: 'No status (grey dot)' },
  { name: 'note / note-bg', cssVar: '--note', use: 'Agent updates, version notes, drill-down origin' },
  { name: 'source-copilot / -bg', cssVar: '--source-copilot-bg', use: 'Copilot badge on trace steps' },
  { name: 'source-cristal / -bg', cssVar: '--source-cristal-bg', use: 'Cristal badge on trace steps' },
  { name: 'trace-copilot', cssVar: '--trace-copilot', use: 'Copilot step bar in the end-to-end flow' },
  { name: 'trace-cristal', cssVar: '--trace-cristal', use: 'Cristal step bar in the end-to-end flow' },
  { name: 'trace-error', cssVar: '--trace-error', use: 'Failed step bar' },
  { name: 'trace-unknown', cssVar: '--trace-unknown', use: 'Missing trace (hatched)' },
];

export const chartTokens = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-bad', 'chart-grid', 'chart-axis', 'chart-weekend', 'chart-marker', 'chart-target', 'chart-track']
  .map(n => ({ name: n, cssVar: `--${n}` }));

export const typeScale = [
  { cls: 'text-page-title', use: 'Page title (18 px, semibold)' },
  { cls: 'text-section-title', use: 'Panel title (20 px, semibold)' },
  { cls: 'text-kpi', use: 'Figure in a strip (24 px, semibold)' },
  { cls: 'text-figure', use: 'Figure in the left column (20 px, semibold)' },
  { cls: 'text-lede', use: 'Summary sentence at the top of the left column (15 px)' },
  { cls: 'text-body', use: 'Body text (14 px)' },
  { cls: 'text-card-title', use: 'Chart title (13 px, semibold)' },
  { cls: 'text-small', use: 'Tables, lists (13 px)' },
  { cls: 'text-caption', use: 'Labels, comparison lines, legends (12 px)' },
  { cls: 'text-overline', use: 'Group headings in the left column (11 px, caps)' },
] as const;
