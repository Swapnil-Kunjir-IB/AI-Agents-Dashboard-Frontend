import { Link, Outlet } from '@tanstack/react-router';
import { RefreshCwIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageContainer } from '@/components/common';
import { cn } from '@/lib/utils';
import { DEFAULT_FILTERS } from '@/models';
import { useAppShellVM } from '@/viewmodels/useAppShellVM';
import { GlobalFilterBar } from './GlobalFilterBar';

/** Header (title, actions, page tabs) + global filters + current page. */
export function AppShell() {
  const vm = useAppShellVM();

  return (
    <div className="min-h-screen">
      <header className="border-b bg-card">
        <PageContainer className="pt-4.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-page-title text-strong">AI Agents Performance Overview</h1>
              {vm.usingSampleData && <Badge variant="warn">Sample data</Badge>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {vm.delayed
                ? <Badge variant="bad">{vm.delayedLabel}</Badge>
                : <span className="text-caption text-muted-foreground">{vm.dataLabel}</span>}
              {vm.refreshEnabled ? (
                <Button variant="outline" size="sm" onClick={vm.refresh} disabled={vm.refreshing}>
                  <RefreshCwIcon className={cn(vm.refreshing && 'animate-spin')} />Refresh
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={vm.refresh} title="Not available yet" aria-label="Refresh (not available yet)">
                  <RefreshCwIcon />Refresh<Badge variant="outline">TBD</Badge>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={vm.download} title="Not available yet" aria-label="Download (not available yet)">
                Download<Badge variant="outline">TBD</Badge>
              </Button>
              <Button variant="outline" size="sm" onClick={vm.share} title="Not available yet" aria-label="Share this view (not available yet)">
                Share this view<Badge variant="outline">TBD</Badge>
              </Button>
            </div>
          </div>
          <nav aria-label="Pages" className="mt-4 flex flex-wrap gap-1">
            {vm.pages.map(p => (
              <Link
                key={p.to} to={p.to} search={prev => ({ ...DEFAULT_FILTERS, ...prev })}
                className="border-b-3 border-transparent px-3.5 py-2.5 text-body text-muted-foreground no-underline hover:text-strong"
                activeProps={{ className: 'border-primary! font-semibold text-primary!' }}
              >
                {p.label}
              </Link>
            ))}
          </nav>
        </PageContainer>
      </header>

      <GlobalFilterBar />

      <main><PageContainer className="pt-4.5 pb-10"><Outlet /></PageContainer></main>
    </div>
  );
}
