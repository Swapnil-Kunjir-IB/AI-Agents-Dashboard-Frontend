import { useState } from 'react';
import { Link, Outlet } from '@tanstack/react-router';
import { RefreshCwIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { PageContainer } from '@/components/common';
import { cn } from '@/lib/utils';
import { DEFAULT_FILTERS } from '@/models';
import { useAppShellVM } from '@/viewmodels/useAppShellVM';
import { GlobalFilterBar } from './GlobalFilterBar';

/** Header (title, data time, Refresh, Share, Export), filters, page tabs, then the current page. */
export function AppShell() {
  const vm = useAppShellVM();
  const [exportOpen, setExportOpen] = useState(false);
  const menuItem = 'block w-full cursor-pointer rounded-md px-2.5 py-2 text-left text-small whitespace-nowrap hover:bg-accent';
  const pick = (fn: () => void) => () => { setExportOpen(false); fn(); };

  return (
    <div className="min-h-screen">
      <header className="relative z-20 border-b bg-card">
        <PageContainer className="flex flex-col gap-3 pt-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
            <h1 className="flex-auto text-page-title text-strong">
              AI Agents Performance Overview
              {vm.usingSampleData && <Badge variant="warn" className="ml-2 align-middle">Sample data</Badge>}
            </h1>
            {vm.delayed
              ? <Badge variant="bad">{vm.delayedLabel}</Badge>
              : <span className="text-caption text-muted-foreground" title={vm.dataTitle}>{vm.dataLabel}</span>}
            <Button variant="outline" onClick={vm.refresh} disabled={vm.refreshing}>
              {vm.refreshing && <RefreshCwIcon className="animate-spin" />}Refresh
            </Button>
            <Button variant="outline" onClick={vm.openShare}>Share this view</Button>
            <Popover open={exportOpen} onOpenChange={setExportOpen}>
              <PopoverTrigger asChild><Button variant="outline">Export ▾</Button></PopoverTrigger>
              <PopoverContent align="end" className="w-auto min-w-52 p-1">
                <button type="button" className={menuItem} onClick={pick(vm.downloadPdf)}>Page as PDF</button>
                <button type="button" className={menuItem} onClick={pick(vm.downloadCsv)}>Underlying data (CSV)</button>
                <button type="button" className={menuItem} onClick={pick(vm.downloadSlide)}>Summary slide (PowerPoint)</button>
              </PopoverContent>
            </Popover>
          </div>

          <GlobalFilterBar />

          <nav aria-label="Pages" className="flex gap-6 overflow-x-auto whitespace-nowrap">
            {vm.pages.map(p => (
              <Link
                key={p.to} to={p.to} search={prev => ({ ...DEFAULT_FILTERS, ...prev })}
                className="border-b-2 border-transparent py-2.5 text-muted-foreground no-underline hover:text-strong"
                activeProps={{ className: cn('border-primary! font-semibold text-strong!'), 'aria-current': 'page' }}
              >
                {p.label}
              </Link>
            ))}
          </nav>
        </PageContainer>
      </header>

      <main><PageContainer className="pt-6 pb-12"><Outlet /></PageContainer></main>

      <Dialog open={vm.shareOpen} onOpenChange={vm.setShareOpen}>
        <DialogContent>
          <DialogTitle>Share this view</DialogTitle>
          <DialogDescription>The link keeps your current page and filters.</DialogDescription>
          <Input className="mt-3" readOnly aria-label="Link" value={vm.shareUrl} onFocus={e => e.target.select()} />
          <div className="mt-3.5 flex justify-end gap-2">
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <Button onClick={vm.copyLink}>Copy link</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
