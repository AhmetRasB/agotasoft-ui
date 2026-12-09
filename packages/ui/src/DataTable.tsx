import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { BOX } from './Checkbox.js';
import { Skeleton } from './Skeleton.js';
import { cn } from './cn.js';
import { addDecimals, compareDecimals, isDecimalString } from './decimal.js';
import { formatDate, formatMoney, formatNumber, getCollator } from './format.js';
import { useLocale } from './locale.js';

export type ColumnType = 'text' | 'number' | 'money' | 'date';

export interface Column<T> {
  id: string;
  header: ReactNode;
  /** Raw value used for sorting, totals and CSV. */
  value: (row: T) => string | number | Date | null | undefined;
  /** Custom cell; defaults to the formatted value. */
  cell?: (row: T) => ReactNode;
  /** number and money are right-aligned with tabular figures (D7). */
  type?: ColumnType;
  sortable?: boolean;
  /** Show the column sum in the footer (number and money). */
  total?: boolean;
  /** Plain-text header for CSV and the sort button's name when `header` is not a string. */
  label?: string;
  className?: string;
}

export interface SortState {
  id: string;
  dir: 'asc' | 'desc';
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowId: (row: T) => string;
  /** Table caption, also its accessible name. Use `captionHidden` to keep it for screen readers only. */
  caption: ReactNode;
  captionHidden?: boolean;
  defaultSort?: SortState;
  /** Opens a row. Rows become focusable: one Tab stop, Up/Down/Home/End move, Enter opens. */
  onRowClick?: (row: T) => void;
  /** Selected row ids (controlled). With `onSelectionChange`, adds a checkbox column; Space toggles the focused row. */
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Buttons for the selected rows, shown in a bar above the table while something is selected. */
  bulkActions?: ReactNode;
  /** Row name for its checkbox ("Seç: FŞ-2026-0142"). Default: the first column's value. */
  rowLabel?: (row: T) => string;
  /** Shows placeholder rows (and keeps the header) while data loads; the table is `aria-busy`. */
  loading?: boolean;
  /** Number of placeholder rows while loading. Default 5. */
  loadingRows?: number;
  /** Shown instead of the body when there are no rows, e.g. an EmptyState. */
  empty?: ReactNode;
  /** Footer label of the totals row. Default from `LocaleProvider` (`Toplam`). */
  totalLabel?: string;
  className?: string;
}

const isNumeric = (t?: ColumnType) => t === 'number' || t === 'money';

export function formatCell(type: ColumnType | undefined, v: unknown, locale?: string): string {
  if (v === null || v === undefined || v === '') return '';
  if (type === 'money' && (typeof v === 'number' || isDecimalString(v))) return formatMoney(v, { locale });
  if (type === 'number' && (typeof v === 'number' || isDecimalString(v))) return formatNumber(v, { locale });
  if (type === 'date' && (v instanceof Date || typeof v === 'string' || typeof v === 'number')) return formatDate(v, { locale });
  return String(v);
}

export function compareValues(a: unknown, b: unknown, locale?: string): number {
  if (a === b) return 0;
  if (a === null || a === undefined || a === '') return 1;
  if (b === null || b === undefined || b === '') return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return getCollator(locale).compare(String(a), String(b));
}

/** Stable sort; empty values last in both directions. `locale` picks the collation (default `tr-TR`). */
export function sortRows<T>(rows: T[], columns: Column<T>[], sort?: SortState, locale?: string): T[] {
  const col = sort && columns.find((c) => c.id === sort.id);
  if (!col || !sort) return rows;
  const sign = sort.dir === 'asc' ? 1 : -1;
  const numeric = isNumeric(col.type);
  const isAmount = (v: unknown): v is number | string => typeof v === 'number' || isDecimalString(v);
  const compare = (a: unknown, b: unknown) => (numeric && isAmount(a) && isAmount(b) ? compareDecimals(a, b) : compareValues(a, b, locale));
  return rows
    .map((row, i) => ({ row, i, v: col.value(row) }))
    .sort((x, y) => {
      const empty = (v: unknown) => v === null || v === undefined || v === '';
      if (empty(x.v) !== empty(y.v)) return empty(x.v) ? 1 : -1; // empties last in both directions
      return sign * compare(x.v, y.v) || x.i - y.i;
    })
    .map((x) => x.row);
}

/**
 * Sums in cents to avoid floating-point drift (0.1 + 0.2). When any value is a decimal string
 * (`"12345678901234567.89"`) the sum is exact and returned as a decimal string.
 */
export function columnTotal<T>(rows: T[], col: Column<T>): number | string {
  const values = rows.map((r) => col.value(r)).filter((v): v is number | string => typeof v === 'number' || isDecimalString(v));
  if (values.some((v) => typeof v === 'string')) return addDecimals(values);
  const cents = values.reduce<number>((s, v) => s + Math.round((v as number) * 100), 0);
  return cents / 100;
}

/** Data table for dense business screens. Row height and cell padding follow `data-density` (D11). */
export function DataTable<T>({
  columns, rows, rowId, caption, captionHidden, defaultSort, onRowClick, selectedIds, onSelectionChange, bulkActions, rowLabel,
  loading = false, loadingRows = 5, empty, totalLabel, className,
}: DataTableProps<T>) {
  const { locale, messages } = useLocale();
  const [sort, setSort] = useState<SortState | undefined>(defaultSort);
  const [focusId, setFocusId] = useState<string>();
  const sorted = useMemo(() => sortRows(rows, columns, sort, locale), [rows, columns, sort, locale]);
  const hasTotals = rows.length > 0 && columns.some((c) => c.total);

  const selectable = !!onSelectionChange;
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const ids = sorted.map(rowId);
  const shown = new Set(ids);
  const count = ids.filter((id) => selected.has(id)).length;
  const others = () => [...selected].filter((x) => !shown.has(x));
  const toggleRow = (id: string) => onSelectionChange?.(selected.has(id) ? [...selected].filter((x) => x !== id) : [...selected, id]);
  const toggleAll = () =>
    onSelectionChange?.(count === ids.length ? others() : [...new Set([...selected, ...ids])]);
  const label = (row: T) => rowLabel?.(row) ?? String(columns[0]?.value(row) ?? '');

  const focusable = !!onRowClick || selectable;
  const stop = focusId !== undefined && shown.has(focusId) ? focusId : ids[0];
  const onRowKey = (e: KeyboardEvent<HTMLTableRowElement>, row: T, i: number) => {
    if (e.target !== e.currentTarget) return; // keys inside a cell's own button or link
    const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : -1;
    if (to >= 0 && to < ids.length) (e.currentTarget.parentElement?.children[to] as HTMLElement | undefined)?.focus();
    else if (e.key === 'Enter' && onRowClick) onRowClick(row);
    else if (e.key === ' ' && selectable) toggleRow(rowId(row));
    else return;
    e.preventDefault();
  };

  const toggle = (id: string) =>
    setSort((s) => (s?.id !== id ? { id, dir: 'asc' } : s.dir === 'asc' ? { id, dir: 'desc' } : undefined));

  const cellBase = 'h-(--row-h) px-(--cell-px) whitespace-nowrap';
  const align = (c: Column<T>) => (isNumeric(c.type) ? 'text-right tabular-nums' : 'text-left');

  return (
    <div className={cn('overflow-auto rounded-card border border-border bg-card', className)}>
      {selectable && (
        <div aria-live="polite" className={cn(count > 0 && 'flex flex-wrap items-center gap-2 border-b border-border bg-accent px-(--cell-px) py-2 text-body')}>
          {count > 0 && (
            <>
              <span className="font-medium">{messages.selectedCount.replace('{count}', String(count))}</span>
              {bulkActions}
              <button
                type="button"
                onClick={() => onSelectionChange?.(others())}
                className="ml-auto rounded-control px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {messages.clearSelection}
              </button>
            </>
          )}
        </div>
      )}
      <table aria-busy={loading || undefined} className="w-full border-collapse text-body">
        <caption className={cn('px-(--cell-px) py-2 text-left text-section font-semibold', captionHidden && 'sr-only')}>{caption}</caption>
        <thead className="sticky top-0 z-10 bg-card">
          <tr className="border-b border-border">
            {selectable && (
              <th scope="col" className={cn(cellBase, 'w-0')}>
                <Box
                  label={messages.selectAll}
                  checked={ids.length > 0 && count === ids.length}
                  indeterminate={count > 0 && count < ids.length}
                  disabled={ids.length === 0}
                  onChange={toggleAll}
                />
              </th>
            )}
            {columns.map((c) => {
              const dir = sort?.id === c.id ? sort.dir : undefined;
              const Icon = dir === 'asc' ? ArrowUp : dir === 'desc' ? ArrowDown : ChevronsUpDown;
              return (
                <th
                  key={c.id}
                  scope="col"
                  aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : undefined}
                  className={cn(cellBase, 'text-label font-medium text-muted-foreground', align(c), c.className)}
                >
                  {c.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggle(c.id)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-control hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
                        isNumeric(c.type) && 'flex-row-reverse',
                        dir && 'text-foreground',
                      )}
                    >
                      {c.header}
                      <Icon aria-hidden className={cn('size-3.5', !dir && 'opacity-50')} strokeWidth={1.5} />
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: loadingRows }, (_, r) => (
              <tr key={`loading-${r}`} className="border-b border-border last:border-b-0">
                {selectable && <td className={cellBase} />}
                {columns.map((c, i) => (
                  <td key={c.id} className={cn(cellBase, c.className)}>
                    <Skeleton className={isNumeric(c.type) ? 'ml-auto h-3.5 w-20' : 'h-3.5 w-3/4'} label={r === 0 && i === 0} />
                  </td>
                ))}
              </tr>
            ))}
          {!loading && sorted.length === 0 && (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)}>{empty ?? <div className="px-(--cell-px) py-6 text-center text-muted-foreground">{messages.noRecords}</div>}</td>
            </tr>
          )}
          {!loading && sorted.map((row, i) => {
            const id = ids[i]!;
            const on = selected.has(id);
            return (
            <tr
              key={id}
              tabIndex={focusable ? (id === stop ? 0 : -1) : undefined}
              onFocus={focusable ? () => setFocusId(id) : undefined}
              onKeyDown={focusable ? (e) => onRowKey(e, row, i) : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'border-b border-border last:border-b-0',
                focusable && 'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                onRowClick && 'cursor-pointer hover:bg-accent',
                on && 'bg-accent',
              )}
            >
              {selectable && (
                <td className={cellBase} onClick={(e) => e.stopPropagation()}>
                  <Box label={`${messages.selectRow} ${label(row)}`} checked={on} tabIndex={-1} onChange={() => toggleRow(id)} />
                </td>
              )}
              {columns.map((c) => (
                <td key={c.id} className={cn(cellBase, align(c), c.className)}>
                  {c.cell ? c.cell(row) : formatCell(c.type, c.value(row), locale)}
                </td>
              ))}
            </tr>
            );
          })}
        </tbody>
        {hasTotals && !loading && (
          <tfoot>
            <tr className="border-t border-border bg-muted font-semibold">
              {selectable && <td className={cellBase} />}
              {columns.map((c, i) => (
                <td key={c.id} className={cn(cellBase, align(c), c.className)}>
                  {c.total ? formatCell(c.type, columnTotal(rows, c), locale) : i === 0 ? (totalLabel ?? messages.total) : null}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** Bare checkbox for row selection; the name is in `aria-label`, the box looks like Checkbox. */
function Box({ label, indeterminate = false, ...props }: { label: string; checked: boolean; indeterminate?: boolean; disabled?: boolean; tabIndex?: number; onChange: () => void }) {
  return (
    <span className="relative flex">
      <input
        type="checkbox"
        aria-label={label}
        ref={(el) => {
          if (el) el.indeterminate = indeterminate;
        }}
        className={BOX}
        {...props}
      />
      <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute inset-0 hidden size-4 fill-none stroke-background stroke-2 peer-checked:block peer-indeterminate:block">
        <path d={indeterminate ? 'M4.5 8h7' : 'M4 8.5l2.5 2.5L12 5.5'} />
      </svg>
    </span>
  );
}

/**
 * Rows to CSV that Turkish Excel opens correctly: `;` separator, tr-TR numbers (1.234,56), dates as 05.12.2026, UTF-8 BOM.
 * Values are the raw `value()`s, not the custom cells.
 */
export function toCsv<T>(columns: Column<T>[], rows: T[], { bom = true }: { bom?: boolean } = {}): string {
  const esc = (s: string) => (/[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const num = (v: number | string) => formatNumber(v).replace('−', '-');
  const head = columns.map((c) => esc(c.label ?? (typeof c.header === 'string' ? c.header : c.id))).join(';');
  const body = rows.map((r) =>
    columns
      .map((c) => {
        const v = c.value(r);
        if (typeof v === 'number' || (isNumeric(c.type) && isDecimalString(v))) return esc(num(v));
        return esc(formatCell(c.type === 'date' ? 'date' : 'text', v));
      })
      .join(';'),
  );
  return (bom ? '﻿' : '') + [head, ...body].join('\r\n') + '\r\n';
}
