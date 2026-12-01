import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { fmtMoney, fmtPct, fmtSec, fmtWait, fmtWhen } from '@/lib/format';
import type { DisruptionRow, IssueBox, IssueRow, RecurringErrorRow, TurnIssueRow } from '@/models';

type Col<R> = ColumnDef<R, unknown>;
const wide = { className: 'min-w-[240px]' };
const mono = { className: 'font-mono text-caption break-words min-w-[220px]' };

/** Question text, or a note when the role may not see content. */
const Question = ({ q }: { q: string | null }) => (q == null ? <span className="text-muted-foreground italic">Restricted</span> : <>{q}</>);

const when: Col<TurnIssueRow> = { id: 'when', header: 'When', cell: c => <span className="whitespace-nowrap">{fmtWhen(c.row.original.time)}</span> };
const person: Col<TurnIssueRow> = { id: 'person', header: 'Person', cell: c => <span className="whitespace-nowrap">{c.row.original.person}</span> };
const question: Col<TurnIssueRow> = { id: 'question', header: 'Question', meta: wide, cell: c => <Question q={c.row.original.question} /> };
const trust: Col<TurnIssueRow> = { id: 'trust', header: 'Trust score', cell: c => (c.row.original.trustScore == null ? '—' : fmtPct(c.row.original.trustScore)) };
const review: Col<TurnIssueRow> = { id: 'review', header: 'Review status', cell: c => <span className="whitespace-nowrap">{c.row.original.reviewStatus}</span> };

const STATUS = { new: { label: 'New', variant: 'bad' }, ongoing: { label: 'Ongoing', variant: 'warn' }, stopped: { label: 'Stopped', variant: 'good' } } as const;

const disruptionCols: Col<DisruptionRow>[] = [
  { id: 'start', header: 'Started', cell: c => <span className="whitespace-nowrap">{fmtWhen(c.row.original.startedAt)}</span> },
  { id: 'next', header: 'Next success', cell: c => <span className="whitespace-nowrap">{fmtWhen(c.row.original.nextSuccessAt)}</span> },
  { id: 'min', header: 'Lasted (up to)', cell: c => c.row.original.minutes + ' min' },
  { id: 'cause', header: 'Cause', cell: c => c.row.original.cause },
  { id: 'n', header: 'Failed questions', cell: c => c.row.original.failedQuestions },
  { id: 'people', header: 'People', cell: c => c.row.original.people },
  { id: 'err', header: 'First error', meta: mono, cell: c => c.row.original.firstError },
];

const recurringCols: Col<RecurringErrorRow>[] = [
  { id: 'sig', header: 'Error', meta: mono, cell: c => c.row.original.signature },
  { id: 'step', header: 'Step', cell: c => c.row.original.step },
  { id: 'times', header: 'Times', cell: c => c.row.original.times },
  { id: 'first', header: 'First seen', cell: c => <span className="whitespace-nowrap">{fmtWhen(c.row.original.firstSeen)}</span> },
  { id: 'last', header: 'Last seen', cell: c => <span className="whitespace-nowrap">{fmtWhen(c.row.original.lastSeen)}</span> },
  { id: 'trend', header: 'Trend', cell: c => { const r = c.row.original; return <span className="whitespace-nowrap">{r.thisWeek > r.lastWeek ? '▲ ' : r.thisWeek < r.lastWeek ? '▼ ' : ''}{r.thisWeek} this week</span>; } },
  { id: 'status', header: 'Status', cell: c => { const s = STATUS[c.row.original.status]; return s ? <Badge variant={s.variant}>{s.label}</Badge> : null; } },
];

const TURN_COLS: Record<Exclude<IssueBox, 'disruptions' | 'recurringErrors'>, Col<TurnIssueRow>[]> = {
  failed: [when, question,
    { id: 'step', header: 'Failed step', cell: c => c.row.original.failedStep },
    { id: 'err', header: 'Error message', meta: mono, cell: c => c.row.original.errorMessage }],
  slow: [when, question,
    { id: 'total', header: 'Total', cell: c => <span className="whitespace-nowrap">{fmtWait(c.row.original.waitSeconds ?? 0)}</span> },
    { id: 'cp', header: 'Copilot', cell: c => fmtSec(c.row.original.copilotSeconds ?? 0) },
    { id: 'cr', header: 'Cristal', cell: c => fmtSec(c.row.original.cristalSeconds ?? 0) },
    { id: 'slowest', header: 'Slowest step', cell: c => (c.row.original.slowestStep ? `${c.row.original.slowestStep} (${fmtSec(c.row.original.slowestStepSeconds ?? 0)})` : '—') }],
  lowScore: [when, question, { id: 'issue', header: 'Issue', cell: c => c.row.original.issue }, trust, review],
  thumbsDown: [when, person, question, trust, review],
  expensive: [question, person,
    { id: 'calls', header: 'AI model calls', cell: c => c.row.original.modelCalls },
    { id: 'tokens', header: 'Tokens', cell: c => (c.row.original.tokens ?? 0).toLocaleString('en-GB') },
    { id: 'cost', header: 'Cost', cell: c => fmtMoney(c.row.original.cost ?? 0) }],
  accessDenied: [when, person, question, { id: 'data', header: 'Data asked for', meta: { className: 'font-mono text-caption' }, cell: c => c.row.original.dataAskedFor }],
  missingTrace: [when, person, question,
    { id: 'result', header: 'Result', cell: c => (c.row.original.hasAnswer ? 'Answered, but no Cristal trace to show the steps' : 'Failed, and no Cristal trace to show why') }],
};

/** Columns for the selected Issues box. */
export function issueColumns(box: IssueBox): Col<IssueRow>[] {
  if (box === 'disruptions') return disruptionCols as Col<IssueRow>[];
  if (box === 'recurringErrors') return recurringCols as Col<IssueRow>[];
  return TURN_COLS[box] as Col<IssueRow>[];
}
