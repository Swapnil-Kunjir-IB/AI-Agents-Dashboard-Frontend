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
  /** Caption and line above the table; search sits on the right of it. */
  heading?: { title: string; sub?: string };
}

/** Table on TanStack Table: optional search, View button per row, server-side "Load more". */
export function DataTable<T>({ columns, rows, onOpen, loading, emptyText, search, paging, label, heading }: DataTableProps<T>) {
  const table = useReactTable({ data: rows, columns, getCoreRowModel: getCoreRowModel() });
  const colCount = columns.length + (onOpen ? 1 : 0);

  return (
    <div>
      {(heading || search) && (
        <div className="mb-2 flex flex-wrap items-end justify-between gap-2.5">
          {heading ? (
            <div>
              <div className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">{heading.title}</div>
              {heading.sub && <div className="mt-0.5 text-caption text-muted-foreground">{heading.sub}</div>}
            </div>
          ) : <span />}
          {search && (
            <div className="relative w-full max-w-[260px]">
              <SearchIcon className="pointer-events-none absolute top-2 left-3 size-4 text-muted-foreground" />
              <Input className="h-8 rounded-full pl-8.5" value={search.value} placeholder={search.placeholder} aria-label={search.placeholder} onChange={e => search.onChange(e.target.value)} />
            </div>
          )}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-small" aria-label={label}>
          <thead>
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id}>
                {hg.headers.map(h => (
                  <th key={h.id} scope="col" className="border-b py-2 pr-2 text-left align-bottom text-caption font-semibold text-muted-foreground">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
                {onOpen && <th className="border-b py-2"><span className="sr-only">Open</span></th>}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 4 }, (_, i) => (
                <tr key={i}><td colSpan={colCount} className="py-2"><Skeleton className="h-5" /></td></tr>
              ))
              : table.getRowModel().rows.map(r => (
                <tr key={r.id} className="border-t border-border-subtle hover:bg-hover">
                  {r.getVisibleCells().map(c => (
                    <td key={c.id} className={cn('py-2 pr-2 align-top', (c.column.columnDef.meta as { className?: string } | undefined)?.className)}>
                      {flexRender(c.column.columnDef.cell, c.getContext())}
                    </td>
                  ))}
                  {onOpen && (
                    <td className="py-1.5 pr-2 text-right">
                      <Button variant="outline" size="xs" onClick={() => onOpen(r.original)}>View</Button>
                    </td>
                  )}
                </tr>
              ))}
            {!loading && !rows.length && (
              <tr><td colSpan={colCount} className="py-6 text-center text-muted-foreground">{emptyText}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {paging && paging.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 text-[12.5px] text-muted-foreground">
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
