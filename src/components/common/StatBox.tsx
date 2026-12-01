import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { InfoTip } from './InfoTip';

export type Trend = 'good' | 'bad' | 'neutral';

interface StatBoxProps {
  label: string;
  value: ReactNode;
  /** One comparison line, e.g. "▲ Up 12 from 108 · previous 30 days". */
  sub?: ReactNode;
  trend?: Trend;
  /** Plain-English definition shown behind ⓘ. */
  info?: ReactNode;
  size?: 'kpi' | 'compact';
  /** Warning badge, e.g. "Needs Copilot Studio billing". */
  badge?: string;
  className?: string;
}

const trendClass: Record<Trend, string> = { good: 'text-good', bad: 'text-bad', neutral: 'text-muted-foreground' };

/** A labelled figure in a box. Used for KPI cards, at-a-glance tiles and placeholder facts. */
export function StatBox({ label, value, sub, trend = 'neutral', info, size = 'kpi', badge, className }: StatBoxProps) {
  return (
    <div className={cn('rounded-md border border-border-subtle bg-muted p-3', className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="text-small font-medium text-regular">{label}</div>
        {info && <InfoTip label={label}>{info}</InfoTip>}
      </div>
      <div className={cn('mt-1 text-strong', size === 'kpi' ? 'text-kpi' : 'text-body')}>{value}</div>
      {sub && <div className={cn('mt-0.5 text-caption', trendClass[trend])}>{sub}</div>}
      {badge && <Badge variant="warn" className="mt-1.5">{badge}</Badge>}
    </div>
  );
}
