import type { ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CollapsiblePanelProps {
  title: string;
  /** Short line under the title, e.g. "145 found". */
  summary: string;
  folded: boolean;
  available: boolean;
  onToggle: () => void;
  /** Relative width when open. */
  grow?: number;
  children: ReactNode;
}

/** One column of a left-to-right drill-down. Folds to a narrow strip with its title written sideways. */
export function CollapsiblePanel({ title, summary, folded, available, onToggle, grow = 1, children }: CollapsiblePanelProps) {
  if (folded) {
    return (
      <button
        type="button" onClick={onToggle} disabled={!available} aria-expanded={false} aria-label={`${title}: ${summary}${available ? '. Open' : ''}`}
        className={cn('flex w-full shrink-0 flex-row lg:min-h-[520px] items-center gap-3 rounded-lg border px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-12 lg:flex-col lg:px-0 lg:py-3',
          available ? 'cursor-pointer bg-card text-strong hover:border-input' : 'cursor-default bg-background text-disabled')}
      >
        <ChevronRightIcon className="size-4 shrink-0" />
        <span className="text-small font-semibold whitespace-nowrap lg:[writing-mode:vertical-rl]">{title}</span>
        <span className="truncate text-caption text-muted-foreground lg:[writing-mode:vertical-rl]">{summary}</span>
      </button>
    );
  }
  return (
    <section className="flex min-w-0 flex-col rounded-lg border bg-card lg:min-h-[520px]" style={{ flex: `${grow} 1 0%` }} aria-label={title}>
      <header className="flex items-start justify-between gap-2 border-b border-border-subtle px-3.5 py-2.5">
        <div className="min-w-0">
          <h2 className="text-card-title text-strong">{title}</h2>
          <p className="truncate text-caption text-muted-foreground">{summary}</p>
        </div>
        <button type="button" onClick={onToggle} aria-expanded aria-label={'Fold ' + title}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-strong focus-visible:ring-2 focus-visible:ring-ring">
          <ChevronLeftIcon className="size-4" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-auto p-3">{children}</div>
    </section>
  );
}
