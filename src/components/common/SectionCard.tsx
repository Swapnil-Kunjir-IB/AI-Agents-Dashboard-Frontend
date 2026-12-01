import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SectionCardProps {
  id?: string;
  title: string;
  /** The one question this section answers, shown under the title. */
  question?: string;
  /** Right side of the header: section toggles, local filters. */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A page section: title, its question, optional actions, content. */
export function SectionCard({ id, title, question, actions, children, className }: SectionCardProps) {
  return (
    <Card id={id} className={cn('scroll-mt-4 p-5', className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-section-title text-strong">{title}</h2>
          {question && <p className="mt-0.5 text-small text-muted-foreground">{question}</p>}
        </div>
        {actions}
      </div>
      {children}
    </Card>
  );
}
