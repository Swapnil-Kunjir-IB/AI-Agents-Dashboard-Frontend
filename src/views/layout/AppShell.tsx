import { Link, Outlet } from '@tanstack/react-router';
import { ChevronDownIcon, RefreshCwIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { PageContainer } from '@/components/common';
import { cn } from '@/lib/utils';
import { DEFAULT_FILTERS } from '@/models';
import { useAppShellVM } from '@/viewmodels/useAppShellVM';
import { GlobalFilterBar } from './GlobalFilterBar';

/** Header (title, actions, page tabs) + global filters + current page. */
export function AppShell() {
  const vm = useAppShellVM();
  const menuItem = 'block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left text-small hover:bg-muted';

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
              <Button variant="outline" size="sm" onClick={vm.refresh} disabled={vm.refreshing}>
                <RefreshCwIcon className={cn(vm.refreshing && 'animate-spin')} />Refresh
              </Button>
              <Popover>
                <PopoverTrigger asChild><Button variant="outline" size="sm">Download<ChevronDownIcon /></Button></PopoverTrigger>
                <PopoverContent align="end" className="w-60 p-1">
                  <button type="button" className={menuItem} onClick={vm.downloadPdf}>Page as PDF</button>
                  <button type="button" className={menuItem} onClick={vm.downloadCsv}>Underlying data (CSV)</button>
                  <button type="button" className={menuItem} onClick={vm.downloadSlide}>Summary slide (PowerPoint)</button>
                </PopoverContent>
              </Popover>
              <Button variant="outline" size="sm" onClick={vm.share}>Share this view</Button>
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
