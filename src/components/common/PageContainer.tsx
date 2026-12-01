import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Centres content at the page's max width with responsive side padding. */
export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1360px] px-4 sm:px-8', className)}>{children}</div>;
}
