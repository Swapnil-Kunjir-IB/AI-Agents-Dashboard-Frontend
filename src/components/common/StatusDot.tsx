import { cn } from '@/lib/utils';

export type Tone = 'good' | 'bad' | 'watch' | 'neutral';

const dot: Record<Tone, string> = {
  good: 'bg-good-solid',
  bad: 'bg-bad-solid',
  watch: 'border-2 border-warn-solid bg-transparent',
  neutral: 'bg-neutral-solid',
};

/** Text colour for a status word ("On track", "Watch"…). */
export const toneText: Record<Tone, string> = { good: 'text-good', bad: 'text-bad', watch: 'text-warn', neutral: 'text-muted-foreground' };

/** Filled dot = on track / needs attention, ring = watch, grey = no status. */
export function StatusDot({ tone, className }: { tone: Tone; className?: string }) {
  return <span aria-hidden className={cn('inline-block size-2.5 shrink-0 rounded-full', dot[tone], className)} />;
}
