import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Purple note: version comparison, agent updates on a chart, "you came from…" drill-down origin. */
export function NoteBanner({ children, className, accent = false }: { children: ReactNode; className?: string; accent?: boolean }) {
  return (
    <div className={cn('rounded-md bg-note-bg px-3 py-2 text-small text-note', accent && 'border-l-3 border-note-accent', className)}>
      {children}
    </div>
  );
}
