import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { StatusDot, toneText, type Tone } from './StatusDot';

export interface SideNavItemVM {
  id: string;
  name: string;
  value: string;
  status: string;
  tone: Tone;
  /** Right-hand line under the value: "▲ from 7" or "61% of budget used". */
  detail?: string;
  detailTone?: 'good' | 'bad' | 'neutral';
  detailTitle?: string;
}

const detailClass = { good: 'text-good', bad: 'text-bad', neutral: 'text-muted-foreground' };

/** The left column on every page: a short summary, then whatever follows (nav, list, notes). */
export function SideRail({ lede, children }: { lede?: ReactNode; children: ReactNode }) {
  return (
    <aside className="flex w-full min-w-0 flex-col gap-1.5 lg:w-[340px] lg:shrink-0">
      {lede && <div className="mb-2.5 text-lede text-strong [&_b]:font-semibold">{lede}</div>}
      {children}
    </aside>
  );
}

export function SideNavGroup({ title }: { title: string }) {
  return <div className="mx-3.5 mt-3 mb-0.5 text-overline uppercase tracking-wider text-muted-foreground">{title}</div>;
}

interface SideNavProps {
  label: string;
  items: SideNavItemVM[];
  selected: string;
  onSelect: (id: string) => void;
  loading?: boolean;
  /** Group headings placed before the item with this id. */
  groups?: Record<string, string>;
}

/** Vertical list of areas: dot, name, figure, status, change. Arrow keys move between areas. */
export function SideNav({ label, items, selected, onSelect, loading, groups }: SideNavProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const btns = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role=tab]') ?? []);
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const next = { ArrowDown: (i + 1) % btns.length, ArrowUp: (i - 1 + btns.length) % btns.length, Home: 0, End: btns.length - 1 }[e.key];
    if (next == null) return;
    e.preventDefault();
    btns[next].focus();
    btns[next].click();
  };
  if (loading) return <div className="flex flex-col gap-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div ref={ref} role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKey} className="flex flex-col gap-1.5">
      {items.map(it => {
        const on = it.id === selected;
        return (
          <div key={it.id} className="contents">
            {groups?.[it.id] && <SideNavGroup title={groups[it.id]} />}
            <button
              type="button" role="tab" id={'tab-' + it.id} aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => onSelect(it.id)}
              className={cn(
                'grid min-h-16 w-full cursor-pointer grid-cols-[10px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-lg border border-transparent px-3.5 py-3 text-left outline-none',
                'hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring',
                on && 'border-border-selected bg-card hover:bg-card',
              )}
            >
              <StatusDot tone={it.tone} />
              <span className="font-semibold text-strong">{it.name}</span>
              <span className="text-right text-figure tabular-nums text-strong">{it.value}</span>
              <span />
              <span className={cn('text-caption', toneText[it.tone])}>{it.status}</span>
              <span title={it.detailTitle} className={cn('text-right text-caption tabular-nums', detailClass[it.detailTone ?? 'neutral'])}>{it.detail}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
