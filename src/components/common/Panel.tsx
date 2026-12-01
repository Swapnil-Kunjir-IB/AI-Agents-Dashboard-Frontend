import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PanelProps {
  title: ReactNode;
  /** The one question this area answers. */
  question?: ReactNode;
  /** Right of the title: Day | Week and similar. */
  controls?: ReactNode;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}

/** The white panel on the right of every page, showing the selected area. */
export function Panel({ title, question, controls, children, className, labelledBy }: PanelProps) {
  return (
    <section role="tabpanel" aria-labelledby={labelledBy} className={cn('flex min-w-0 flex-1 flex-col gap-6 rounded-[10px] border bg-card p-4 sm:p-6', className)}>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div className="min-w-0 flex-[1_1_320px]">
          <h2 className="text-section-title text-strong">{title}</h2>
          {question && <div className="text-muted-foreground">{question}</div>}
        </div>
        {controls && <div className="flex flex-wrap items-center gap-2">{controls}</div>}
      </div>
      {children}
    </section>
  );
}

/** Small uppercase caption above a block ("MORE FIGURES"), with an optional line under it. */
export function BlockTitle({ title, sub, className }: { title: string; sub?: string; className?: string }) {
  return (
    <div className={cn('mb-2', className)}>
      <div className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">{title}</div>
      {sub && <div className="mt-1 text-caption text-muted-foreground">{sub}</div>}
    </div>
  );
}

/** Muted note at the bottom of a panel. */
export function PanelNote({ children }: { children: ReactNode }) {
  return <div className="border-t border-border-subtle pt-3 text-caption text-muted-foreground">{children}</div>;
}
