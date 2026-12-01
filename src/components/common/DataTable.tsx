import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface DataTableProps<T> {
  columns: ColumnDef<T, unknown>[];
  rows: T[];
  /** Adds a View button per row. */
  onOpen?: (row: T) => void;
  loading?: boolean;
  emptyText: string;
  search?: { value: string; placeholder: string; onChange: (v: string) => void };
  /** "Showing 50 of 63" + Load more (server paging). */
  paging?: { shown: number; total: number; hasMore: boolean; loadingMore: boolean; loadMore: () => void; moreLabel?: string };
  /** Accessible name for the table. */
  label: string;
}

/** Table on TanStack Table: optional search, View button per row, server-side "Load more". */
export function DataTable<T>({ columns, rows, onOpen, loading, emptyText, search, paging, label }: DataTableProps<T>) {
  const table = useReactTable({ data: rows, columns, getCoreRowModel: getCoreRowModel() });
  const colCount = columns.length + (onOpen ? 1 : 0);

  return (
    <div>
      {search && (
        <div className="relative mb-2.5 max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input className="pl-8" value={search.value} placeholder={search.placeholder} aria-label={search.placeholder} onChange={e => search.onChange(e.target.value)} />
        </div>
      )}
      <div className="overflow-x-auto rounded-md border border-border-subtle">
        <table className="w-full border-collapse text-small" aria-label={label}>
          <thead className="bg-muted">
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id}>
                {hg.headers.map(h => (
                  <th key={h.id} scope="col" className="border-b px-3 py-2 text-left text-caption font-semibold whitespace-nowrap text-muted-foreground">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
                {onOpen && <th className="border-b px-3 py-2"><span className="sr-only">Open</span></th>}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 4 }, (_, i) => (
                <tr key={i}><td colSpan={colCount} className="px-3 py-2"><Skeleton className="h-5" /></td></tr>
              ))
              : table.getRowModel().rows.map(r => (
                <tr key={r.id} className="border-b border-border-subtle last:border-0 hover:bg-muted/60">
                  {r.getVisibleCells().map(c => (
                    <td key={c.id} className={cn('px-3 py-2 align-top', (c.column.columnDef.meta as { className?: string } | undefined)?.className)}>
                      {flexRender(c.column.columnDef.cell, c.getContext())}
                    </td>
                  ))}
                  {onOpen && (
                    <td className="px-3 py-1.5 text-right">
                      <Button variant="outline" size="xs" onClick={() => onOpen(r.original)}>View</Button>
                    </td>
                  )}
                </tr>
              ))}
            {!loading && !rows.length && (
              <tr><td colSpan={colCount} className="px-3 py-6 text-center text-muted-foreground">{emptyText}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {paging && paging.total > 0 && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground">
          <span aria-live="polite">Showing {paging.shown} of {paging.total}</span>
          {paging.hasMore && (
            <Button variant="outline" size="xs" onClick={paging.loadMore} disabled={paging.loadingMore}>
              {paging.loadingMore ? 'Loading…' : paging.moreLabel ?? 'Load 50 more'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
