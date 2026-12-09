import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from './cn.js';
import { formatNumber } from './format.js';
import { useLocale } from './locale.js';

export interface PaginationProps {
  /** Current page, starting at 1. */
  page: number;
  pageSize: number;
  /** Total number of records on the server: numbered pages and the record range. Leave it out for cursor-paged APIs and pass `hasNext`. */
  total?: number;
  /** Cursor mode (no `total`): whether a next page exists, e.g. `nextCursor != null`. Shows "Sayfa N" with previous/next only. */
  hasNext?: boolean;
  onPageChange: (page: number) => void;
  /** Shows a page-size select when set. */
  onPageSizeChange?: (size: number) => void;
  /** Choices for the page-size select. Default 25, 50, 100. */
  pageSizes?: number[];
  /** Accessible name of the navigation. Default from `LocaleProvider` (`Sayfalama`). */
  label?: string;
  className?: string;
}

/** Page numbers to show: first, last, the current one with one neighbour each side, gaps as '…'. */
export function pageItems(page: number, count: number): Array<number | '…'> {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const keep = new Set([1, count, page - 1, page, page + 1]);
  if (page <= 4) [2, 3, 4, 5].forEach((p) => keep.add(p));
  if (page >= count - 3) [count - 4, count - 3, count - 2, count - 1].forEach((p) => keep.add(p));
  const pages = [...keep].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  return pages.flatMap((p, i) => (i > 0 && p - pages[i - 1]! > 1 ? (['…', p] as const) : [p]));
}

const BTN =
  'inline-flex h-8 min-w-8 items-center justify-center rounded-control px-2 text-body tabular-nums transition-colors duration-150 ' +
  'hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:stroke-[1.5]';

/**
 * Page navigation for server-side lists: record range, page numbers, previous/next and an optional page size.
 * Without `total` (cursor-paged APIs) it shows "Sayfa N" and previous/next; keep the cursors of visited pages to go back.
 */
export function Pagination({ page, pageSize, total, hasNext = false, onPageChange, onPageSizeChange, pageSizes = [25, 50, 100], label, className }: PaginationProps) {
  const { locale, messages } = useLocale();
  const cursor = total === undefined;
  const count = cursor ? Math.max(1, page + (hasNext ? 1 : 0)) : Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), count);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total ?? 0);
  const n = (v: number) => formatNumber(v, { locale });
  const go = (p: number) => p !== current && onPageChange(p);

  return (
    <nav aria-label={label ?? messages.pagination} className={cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-body', className)}>
      <p className="text-muted-foreground tabular-nums">
        {cursor
          ? messages.page.replace('{page}', n(current))
          : messages.recordRange.replace('{from}', n(from)).replace('{to}', n(to)).replace('{total}', n(total))}
      </p>
      <div className="flex items-center gap-3">
        {onPageSizeChange && (
          <label className="flex items-center gap-2 text-muted-foreground">
            {messages.pageSize}
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 rounded-control border border-input bg-card px-1.5 text-body text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {pageSizes.map((s) => (
                <option key={s} value={s}>
                  {n(s)}
                </option>
              ))}
            </select>
          </label>
        )}
        <ul className="flex items-center gap-0.5">
          <li>
            <button type="button" aria-label={messages.previousPage} disabled={current <= 1} onClick={() => go(current - 1)} className={BTN}>
              <ChevronLeft aria-hidden />
            </button>
          </li>
          {!cursor && (
            <li className="px-2 text-muted-foreground tabular-nums sm:hidden">{messages.pageOf.replace('{page}', n(current)).replace('{count}', n(count))}</li>
          )}
          {(cursor ? [] : pageItems(current, count)).map((p, i) =>
            p === '…' ? (
              <li key={`gap-${i}`} aria-hidden className="hidden w-6 text-center text-muted-foreground sm:block">
                …
              </li>
            ) : (
              <li key={p} className="hidden sm:block">
                <button
                  type="button"
                  aria-label={messages.page.replace('{page}', n(p))}
                  aria-current={p === current ? 'page' : undefined}
                  onClick={() => go(p)}
                  className={cn(BTN, p === current && 'bg-foreground font-semibold text-background hover:bg-foreground')}
                >
                  {n(p)}
                </button>
              </li>
            ),
          )}
          <li>
            <button type="button" aria-label={messages.nextPage} disabled={current >= count} onClick={() => go(current + 1)} className={BTN}>
              <ChevronRight aria-hidden />
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
