import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { BOX } from './Checkbox.js';
import { Skeleton } from './Skeleton.js';
import { cn } from './cn.js';
import { addDecimals, compareDecimals, isDecimalString } from './decimal.js';
import { formatDate, formatMoney, formatNumber, getCollator, searchKey } from './format.js';
import { clampCell, inRange, nextCell, rangeOf, rangeSize, windowSlots, type CellPos, type CellRange, type Slot } from './grid.js';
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
  /** Include this column in `search`. Default true. */
  searchable?: boolean;
  /** ISO 4217 code of a money column. Default `TRY`. */
  currency?: string;
  /** Column width (px or any CSS length). The table still fills its container. */
  width?: number | string;
  className?: string;
}

/**
 * A row pinned above the data (`pinnedTop`) or below it (`pinnedBottom`): opening balance, carried-forward, server totals.
 * `values` are keyed by column id and formatted like that column; `label` fills the leading columns that have no value.
 * Pinned rows are not sorted, searched, selected or summed.
 */
export interface PinnedRow {
  id: string;
  label?: ReactNode;
  values?: Record<string, string | number | Date | ReactNode | null | undefined>;
}

/** One figure in the summary bar: "Vadesi geçen: ₺352.270,00". */
export interface SummaryItem {
  label: ReactNode;
  /** Numbers and decimal strings are formatted by `type` (default `number`); other nodes are shown as they are. */
  value: ReactNode;
  type?: 'money' | 'number';
  currency?: string;
  /** `danger` for amounts that need attention (overdue). */
  tone?: 'danger';
}

/** Summary bar under the rows: a label on the left ("Ara toplam (9 cari)") and key figures on the right. */
export interface TableSummary {
  label?: ReactNode;
  items?: SummaryItem[];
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
  /** Controlled sort, e.g. kept in the URL. `null` is unsorted. Use with `onSortChange`. */
  sort?: SortState | null;
  /** Called with the next sort when a header is clicked (`null` when the sort is cleared). */
  onSortChange?: (sort: SortState | null) => void;
  /** Rows arrive sorted (server-side); the header shows `sort` but the table does not reorder. */
  manualSort?: boolean;
  /** Rows fixed under the header, e.g. opening balance or carried-forward. */
  pinnedTop?: PinnedRow[];
  /** Rows fixed at the bottom after the totals row, e.g. totals from the server or closing balance. */
  pinnedBottom?: PinnedRow[];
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
  /**
   * Shows only rows matching this text (controlled; the page owns the field). Every word must appear in some column's
   * shown or raw text; case, accents and Turkish İ/ı are ignored. Totals and "select all" then cover the matching rows.
   */
  search?: string;
  /** Scrolls inside this height (px or CSS length); the header and totals row stay visible. */
  maxHeight?: number | string;
  /** Keeps the first column (and the checkbox column) visible while scrolling sideways. */
  stickyFirstColumn?: boolean;
  /**
   * Spreadsheet keys (alpha): the table becomes an ARIA grid with one focused cell. Arrows, Home/End, PageUp/PageDown
   * move (Ctrl/⌘ to the edge), Shift extends a range, Ctrl/⌘+A selects all, Ctrl/⌘+C copies it as TSV for Excel, and
   * the range's count and sum show under the table. Enter or double click opens the row (`onRowClick`); Space selects it.
   */
  cells?: boolean;
  /**
   * With `maxHeight`, above this many rows only the visible rows (and a few around them) are drawn. Rows must keep one
   * height (cells do not wrap). Sorting, search and totals still cover all rows. Default 200.
   */
  virtualizeFrom?: number;
  /** Footer label of the totals row. Default from `LocaleProvider` (`Toplam`). */
  totalLabel?: string;
  /**
   * Summary bar under the rows that stays at the bottom of the screen (or of `maxHeight`) while the rows scroll:
   * row count and the figures that are not column sums (overdue, net balance). Hidden while `loading`.
   */
  summary?: TableSummary;
  className?: string;
}

type RootProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'className'>;

const isNumeric = (t?: ColumnType) => t === 'number' || t === 'money';

export function formatCell(type: ColumnType | undefined, v: unknown, locale?: string, currency?: string): string {
  if (v === null || v === undefined || v === '') return '';
  if (type === 'money' && (typeof v === 'number' || isDecimalString(v))) return formatMoney(v, { locale, currency });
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

/** Rows where every word of `query` appears in a searchable column's shown or raw text; case, accents and İ/ı ignored. */
export function filterRows<T>(rows: T[], columns: Column<T>[], query: string | undefined, locale?: string): T[] {
  const words = searchKey(query ?? '', locale).split(/\s+/).filter(Boolean);
  if (words.length === 0) return rows;
  const cols = columns.filter((c) => c.searchable !== false);
  return rows.filter((row) => {
    const text = searchKey(
      cols
        .map((c) => {
          const v = c.value(row);
          const raw = v === null || v === undefined || v instanceof Date ? '' : String(v);
          return `${formatCell(c.type, v, locale)}\n${isNumeric(c.type) ? raw.replace('.', ',') : raw}`;
        })
        .join('\n'),
      locale,
    );
    return words.every((w) => text.includes(w));
  });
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
  return sum(rows.map((r) => col.value(r)));
}

function sum(all: unknown[]): number | string {
  const values = all.filter((v): v is number | string => typeof v === 'number' || isDecimalString(v));
  if (values.some((v) => typeof v === 'string')) return addDecimals(values);
  const cents = values.reduce<number>((s, v) => s + Math.round((v as number) * 100), 0);
  return cents / 100;
}

/**
 * Sum of a cell range: its money cells, or its number cells when it has no money column. Null when there are none.
 */
export function rangeTotal<T>(columns: Column<T>[], rows: T[], range: CellRange): { type: ColumnType; value: number | string; currency?: string } | null {
  const cols = columns.slice(range.left, range.right + 1);
  const type = cols.some((c) => c.type === 'money') ? 'money' : cols.some((c) => c.type === 'number') ? 'number' : null;
  if (!type) return null;
  const part = rows.slice(range.top, range.bottom + 1);
  const of = cols.filter((c) => c.type === type);
  const value = sum(of.flatMap((c) => part.map((r) => c.value(r))));
  return of[0]!.currency ? { type, value, currency: of[0]!.currency } : { type, value };
}

/** Text that a spreadsheet would run as a formula (`=`, `+`, `-`, `@`, tab, CR) gets a leading `'` (OWASP CSV injection). */
const formulaSafe = (t: string) => (/^[=+\-@\t\r]/.test(t) ? `'${t}` : t);

/**
 * Cells as tab-separated text that Excel pastes into cells: numbers without grouping and with the locale's decimal
 * mark (`-1234,5`), dates as shown, text that could start a formula (`=`, `+`, `-`, `@`) prefixed with `'`.
 */
export function toTsv<T>(columns: Column<T>[], rows: T[], locale?: string): string {
  const mark = (1.5).toLocaleString(locale ?? 'tr-TR').charAt(1);
  const text = (c: Column<T>, v: unknown) => {
    if (typeof v === 'number' || (isNumeric(c.type) && isDecimalString(v))) return String(v).replace('.', mark);
    const t = formatCell(c.type === 'date' ? 'date' : 'text', v, locale);
    const safe = formulaSafe(t);
    return /[\t\n\r"]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return rows.map((r) => columns.map((c) => text(c, c.value(r))).join('\t')).join('\r\n');
}

/** Data table for dense business screens. Row height and cell padding follow `data-density` (D11). */
export function DataTable<T>({
  columns, rows, rowId, caption, captionHidden, defaultSort, onRowClick, selectedIds, onSelectionChange, bulkActions, rowLabel,
  loading = false, loadingRows = 5, empty, search, maxHeight, stickyFirstColumn = false, cells = false, virtualizeFrom = 200, totalLabel, summary, className,
  sort: sortProp, onSortChange, manualSort = false, pinnedTop = [], pinnedBottom = [], ...rest
}: DataTableProps<T> & RootProps) {
  const { locale, messages } = useLocale();
  const [ownSort, setOwnSort] = useState<SortState | undefined>(defaultSort);
  const sort = sortProp === undefined ? ownSort : (sortProp ?? undefined);
  const [focusId, setFocusId] = useState<string>();
  const matching = useMemo(() => filterRows(rows, columns, search, locale), [rows, columns, search, locale]);
  const sorted = useMemo(() => (manualSort ? matching : sortRows(matching, columns, sort, locale)), [matching, columns, sort, locale, manualSort]);
  const hasTotals = matching.length > 0 && columns.some((c) => c.total);
  const scroll = maxHeight !== undefined;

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

  // Cell grid (`cells`): one focused cell and an anchor; the range between them is selected.
  const gridId = useId();
  const tableRef = useRef<HTMLTableElement>(null);
  const [at, setAt] = useState<CellPos>({ row: 0, col: 0 });
  const [anchor, setAnchor] = useState<CellPos>({ row: 0, col: 0 });
  const [active, setActive] = useState(false);
  const [note, setNote] = useState('');
  const reveal = useRef(false);
  const grid = cells && !loading;
  const focusCell = grid ? clampCell(at, sorted.length, columns.length) : null;
  const anchorCell = focusCell && clampCell(anchor, sorted.length, columns.length);
  const range = focusCell && anchorCell ? rangeOf(anchorCell, focusCell) : null;
  const size = range ? rangeSize(range) : 0;
  const cellId = (r: number, c: number) => `${gridId}c${r}-${c}`;
  const n = (x: number) => x.toLocaleString(locale);

  const moveTo = (p: CellPos, extend: boolean) => {
    setAt(p);
    setAnchor(extend && anchorCell ? anchorCell : p);
    setNote('');
    reveal.current = true;
  };

  // Windowing: only rows near the scroll position are drawn; spacers keep the scrollbar's size.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const windowed = scroll && !loading && sorted.length > virtualizeFrom;
  const [win, setWin] = useState({ first: 0, rows: 30, rowH: 0 });
  const measure = () => {
    const el = scrollerRef.current;
    const body = tableRef.current?.tBodies[0];
    if (!el || !body) return;
    const rowH = body.querySelector<HTMLElement>('tr[data-row]')?.offsetHeight || 32;
    const first = Math.max(0, Math.floor((el.scrollTop - body.offsetTop) / rowH));
    const rows = Math.ceil(el.clientHeight / rowH) + 1;
    setWin((w) => (w.first === first && w.rows === rows && w.rowH === rowH ? w : { first, rows, rowH }));
  };
  useLayoutEffect(() => {
    if (windowed) measure();
  });
  const pendingRow = useRef(-1);

  /** Scrolls `el` into view clear of the sticky header, totals and first column. */
  const show = (el: HTMLElement, pinLeft: boolean) => {
    const t = tableRef.current;
    let left = 0;
    if (pinLeft) for (let i = 0; i <= (selectable ? 1 : 0); i++) left += ((el.closest('tr') ?? el).children[i] as HTMLElement).offsetWidth;
    el.style.scrollMargin = `${t?.tHead?.offsetHeight ?? 0}px 0 ${scroll ? (t?.tFoot?.offsetHeight ?? 0) : 0}px ${left}px`;
    el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };
  useEffect(() => {
    if (reveal.current && focusCell) {
      reveal.current = false;
      const el = document.getElementById(cellId(focusCell.row, focusCell.col));
      if (el) show(el, stickyFirstColumn && focusCell.col > 0);
    }
    if (pendingRow.current >= 0) {
      const el = tableRef.current?.tBodies[0]?.querySelector<HTMLElement>(`tr[data-row="${pendingRow.current}"]`);
      pendingRow.current = -1;
      if (el) {
        el.focus({ preventScroll: true });
        show(el, false);
      }
    }
  });

  const copy = () => {
    if (!range) return;
    const tsv = toTsv(columns.slice(range.left, range.right + 1), sorted.slice(range.top, range.bottom + 1), locale);
    const done = (ok: boolean) => setNote(ok ? messages.cellsCopied.replace('{count}', n(size)) : messages.copyFailed);
    const board = typeof navigator === 'undefined' ? undefined : navigator.clipboard;
    if (!board) return done(false);
    board.writeText(tsv).then(() => done(true), () => done(false));
  };

  const onGridKey = (e: KeyboardEvent<HTMLTableElement>) => {
    if (e.target !== e.currentTarget || !focusCell) return; // keys on header buttons or links in cells
    const ctrl = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const last = { row: sorted.length - 1, col: columns.length - 1 };
    if (ctrl && key === 'c') copy();
    else if (ctrl && key === 'a') {
      setAnchor({ row: 0, col: 0 });
      setAt(last);
      setNote('');
    } else if (e.key === 'Escape' && size > 1) setAnchor(focusCell);
    else if (e.key === 'Enter' && onRowClick) onRowClick(sorted[focusCell.row]!);
    else if (e.key === ' ' && selectable) toggleRow(ids[focusCell.row]!);
    else {
      const body = e.currentTarget.parentElement;
      const rowH = e.currentTarget.tBodies[0]?.rows[0]?.offsetHeight || 1;
      const page = scroll && body ? Math.floor(body.clientHeight / rowH) - 2 : 10;
      const next = nextCell(focusCell, e, { rows: sorted.length, cols: columns.length, page });
      if (!next) return;
      moveTo(next, e.shiftKey);
    }
    e.preventDefault();
  };

  const total = size > 1 ? rangeTotal(columns, sorted, range!) : null;
  const status =
    note ||
    (size > 1
      ? [messages.cellCount.replace('{count}', n(size)), total && messages.rangeSum.replace('{sum}', formatCell(total.type, total.value, locale, total.currency))]
          .filter(Boolean)
          .join(' · ')
      : '');

  const focusable = (!!onRowClick || selectable) && !cells;
  const stop = focusId !== undefined && shown.has(focusId) ? focusId : ids[0];
  const onRowKey = (e: KeyboardEvent<HTMLTableRowElement>, row: T, i: number) => {
    if (e.target !== e.currentTarget) return; // keys inside a cell's own button or link
    const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : -1;
    if (to >= 0 && to < ids.length) {
      setFocusId(ids[to]);
      pendingRow.current = to;
    }
    else if (e.key === 'Enter' && onRowClick) onRowClick(row);
    else if (e.key === ' ' && selectable) toggleRow(rowId(row));
    else return;
    e.preventDefault();
  };

  const toggle = (id: string) => {
    const next: SortState | null = sort?.id !== id ? { id, dir: 'asc' } : sort.dir === 'asc' ? { id, dir: 'desc' } : null;
    if (sortProp === undefined) setOwnSort(next ?? undefined);
    onSortChange?.(next);
  };
  const fmt = (c: Column<T>, v: unknown) => formatCell(c.type, v, locale, c.currency);

  const cellBase = 'h-(--row-h) px-(--cell-px) whitespace-nowrap';
  const align = (c: Column<T>) => (isNumeric(c.type) ? 'text-right tabular-nums' : 'text-left');

  // Sticky cells: a collapsed table's borders scroll away, so their edges are inset shadows (literal class names for Tailwind).
  const checkW = 'calc(2 * var(--cell-px) + 1rem)';
  const EDGE: Record<string, string> = {
    r: 'shadow-[inset_-1px_0_var(--color-border)]',
    b: 'shadow-[inset_0_-1px_var(--color-border)]',
    t: 'shadow-[inset_0_1px_var(--color-border)]',
    rb: 'shadow-[inset_-1px_0_var(--color-border),inset_0_-1px_var(--color-border)]',
    rt: 'shadow-[inset_-1px_0_var(--color-border),inset_0_1px_var(--color-border)]',
  };
  /** Props of a cell in the checkbox column (`col` -1) or data column `col`. */
  const cell = (col: number, part: 'head' | 'body' | 'foot', bg: string, ...classes: Array<string | false | undefined>) => {
    const pinned = stickyFirstColumn && col <= 0;
    const edge = EDGE[(pinned && col === 0 ? 'r' : '') + (scroll ? { head: 'b', body: '', foot: 't' }[part] : '')];
    return {
      className: cn(cellBase, col < 0 && !pinned && 'w-0', ...classes, pinned && cn('sticky', part === 'body' ? 'z-[1]' : 'z-[2]', bg), edge),
      style: pinned ? (col < 0 ? { left: 0, width: checkW, minWidth: checkW } : { left: selectable ? checkW : 0 }) : undefined,
    };
  };

  const head = (ci: number, c: Column<T>) => {
    const p = cell(ci, 'head', 'bg-card', 'text-label font-medium text-muted-foreground', align(c), c.className);
    return c.width === undefined ? p : { ...p, style: { ...p.style, width: c.width, minWidth: c.width } };
  };

  /** A pinned row: the label spans the leading columns without a value; values are formatted like their column. */
  const pinnedRow = (p: PinnedRow, part: 'head' | 'foot', index: number | undefined) => {
    const has = (id: string) => p.values?.[id] !== undefined && p.values[id] !== null;
    const lead = p.label === undefined ? 0 : Math.max(1, columns.findIndex((c) => has(c.id)) < 0 ? columns.length : columns.findIndex((c) => has(c.id)));
    const bg = part === 'head' ? 'bg-card' : 'bg-muted';
    const show = (c: Column<T>) => {
      const v = p.values?.[c.id];
      return typeof v === 'number' || typeof v === 'string' || v instanceof Date ? fmt(c, v) : v;
    };
    return (
      <tr key={p.id} data-pinned={p.id} aria-rowindex={index} className={cn('border-border font-semibold', bg, part === 'head' ? 'border-b' : 'border-t')}>
        {selectable && <td {...cell(-1, part, bg)} />}
        {lead > 0 && (
          <td colSpan={lead > 1 ? lead : undefined} {...cell(0, part, bg, 'text-left', columns[0]!.className)}>
            {p.label}
          </td>
        )}
        {columns.slice(lead).map((c, j) => (
          <td key={c.id} {...cell(lead + j, part, bg, align(c), c.className)}>
            {show(c)}
          </td>
        ))}
      </tr>
    );
  };
  const tops = loading ? [] : pinnedTop;
  const bottoms = loading ? [] : pinnedBottom;
  const totalsRow = hasTotals && !loading;

  const bulkBar = selectable && (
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
  );

  const searching = !!search?.trim();
  const OVER = 8;
  const start = Math.max(0, Math.min(win.first - OVER, sorted.length - win.rows - OVER));
  const pinned = cells ? (focusCell?.row ?? -1) : focusable && focusId !== undefined ? ids.indexOf(focusId) : -1;
  const slots: Slot[] = windowed ? windowSlots(start, Math.min(sorted.length, win.first + win.rows + OVER), sorted.length, pinned) : sorted.map((_, i) => i);
  const table = (
    <table
      ref={tableRef}
      aria-busy={loading || undefined}
      className={cn('w-full border-collapse text-body', cells && 'outline-none')}
      aria-rowcount={windowed ? sorted.length + 1 + tops.length + (totalsRow ? 1 : 0) + bottoms.length : undefined}
      {...(cells && {
        role: 'grid',
        'aria-multiselectable': true,
        tabIndex: focusCell ? 0 : undefined,
        'aria-activedescendant': focusCell ? cellId(focusCell.row, focusCell.col) : undefined,
        onKeyDown: onGridKey,
        onFocus: (e: { target: unknown; currentTarget: unknown }) => e.target === e.currentTarget && setActive(true),
        onBlur: (e: { target: unknown; currentTarget: unknown }) => e.target === e.currentTarget && setActive(false),
      })}
    >
      <caption className={cn('px-(--cell-px) py-2 text-left text-section font-semibold', captionHidden && 'sr-only')}>{caption}</caption>
      <thead className="sticky top-0 z-10 bg-card">
        <tr className="border-b border-border" aria-rowindex={windowed ? 1 : undefined}>
          {selectable && (
            <th scope="col" {...cell(-1, 'head', 'bg-card')}>
              <Box
                label={messages.selectAll}
                checked={ids.length > 0 && count === ids.length}
                indeterminate={count > 0 && count < ids.length}
                disabled={ids.length === 0}
                onChange={toggleAll}
              />
            </th>
          )}
          {columns.map((c, ci) => {
            const dir = sort?.id === c.id ? sort.dir : undefined;
            const Icon = dir === 'asc' ? ArrowUp : dir === 'desc' ? ArrowDown : ChevronsUpDown;
            return (
              <th
                key={c.id}
                scope="col"
                aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : undefined}
                {...head(ci, c)}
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
        {tops.map((p, i) => pinnedRow(p, 'head', windowed ? i + 2 : undefined))}
      </thead>
      <tbody>
        {loading &&
          Array.from({ length: loadingRows }, (_, r) => (
            <tr key={`loading-${r}`} className="border-b border-border last:border-b-0">
              {selectable && <td {...cell(-1, 'body', 'bg-card')} />}
              {columns.map((c, i) => (
                <td key={c.id} {...cell(i, 'body', 'bg-card', c.className)}>
                  <Skeleton className={isNumeric(c.type) ? 'ml-auto h-3.5 w-20' : 'h-3.5 w-3/4'} label={r === 0 && i === 0} />
                </td>
              ))}
            </tr>
          ))}
        {!loading && sorted.length === 0 && (
          <tr>
            <td colSpan={columns.length + (selectable ? 1 : 0)}>
              {empty ?? <div className="px-(--cell-px) py-6 text-center text-muted-foreground">{searching ? messages.noMatches : messages.noRecords}</div>}
            </td>
          </tr>
        )}
        {!loading &&
          slots.map((slot) => {
            if (typeof slot !== 'number')
              return (
                <tr key={slot.key} aria-hidden style={{ height: slot.rows * (win.rowH || 32) }}>
                  <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-0" />
                </tr>
              );
            const i = slot;
            const row = sorted[i]!;
            const id = ids[i]!;
            const on = selected.has(id);
            return (
              <tr
                key={id}
                data-row={i}
                aria-rowindex={windowed ? i + 2 + tops.length : undefined}
                tabIndex={focusable ? (id === stop ? 0 : -1) : undefined}
                onFocus={focusable ? () => setFocusId(id) : undefined}
                onKeyDown={focusable ? (e) => onRowKey(e, row, i) : undefined}
                onClick={onRowClick && !cells ? () => onRowClick(row) : undefined}
                onDoubleClick={onRowClick && cells ? () => onRowClick(row) : undefined}
                className={cn(
                  'border-b border-border last:border-b-0',
                  focusable && 'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                  onRowClick && 'cursor-pointer hover:bg-accent',
                  on ? 'bg-accent' : stickyFirstColumn && 'bg-card',
                )}
              >
                {selectable && (
                  <td {...cell(-1, 'body', 'bg-inherit')} onClick={(e) => e.stopPropagation()}>
                    <Box label={`${messages.selectRow} ${label(row)}`} checked={on} tabIndex={-1} onChange={() => toggleRow(id)} />
                  </td>
                )}
                {columns.map((c, ci) => {
                  if (!grid) return (
                    <td key={c.id} {...cell(ci, 'body', 'bg-inherit', align(c), c.className)}>
                      {c.cell ? c.cell(row) : fmt(c, c.value(row))}
                    </td>
                  );
                  const hit = inRange(range, i, ci);
                  const hi = hit && size > 1 && 'bg-accent';
                  const here = focusCell?.row === i && focusCell.col === ci;
                  return (
                    <td
                      key={c.id}
                      id={cellId(i, ci)}
                      aria-selected={hit}
                      onMouseDown={(e) => {
                        if (e.button !== 0) return;
                        if (e.shiftKey) e.preventDefault();
                        moveTo({ row: i, col: ci }, e.shiftKey);
                        if (!(e.target as Element).closest('a,button,input,select,textarea')) tableRef.current?.focus({ preventScroll: true });
                      }}
                      {...cell(ci, 'body', hi || 'bg-inherit', align(c), c.className, hi, here && active && 'outline-2 -outline-offset-2 outline-ring')}
                    >
                      {c.cell ? c.cell(row) : fmt(c, c.value(row))}
                    </td>
                  );
                })}
              </tr>
            );
          })}
      </tbody>
      {(totalsRow || bottoms.length > 0) && (
        <tfoot className={scroll ? 'sticky bottom-0 z-10' : undefined}>
          {totalsRow && <tr className="border-t border-border bg-muted font-semibold" aria-rowindex={windowed ? sorted.length + 2 + tops.length : undefined}>
            {selectable && <td {...cell(-1, 'foot', 'bg-muted')} />}
            {columns.map((c, i) => (
              <td key={c.id} {...cell(i, 'foot', 'bg-muted', align(c), c.className)}>
                {c.total ? fmt(c, columnTotal(matching, c)) : i === 0 ? (totalLabel ?? messages.total) : null}
              </td>
            ))}
          </tr>}
          {bottoms.map((p, i) => pinnedRow(p, 'foot', windowed ? sorted.length + 2 + tops.length + (totalsRow ? 1 : 0) + i : undefined))}
        </tfoot>
      )}
    </table>
  );

  const isFigure = (v: unknown) => typeof v === 'number' || isDecimalString(v);
  const summaryBar = summary && !loading && (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-border bg-muted px-(--cell-px) py-2 text-body',
        // Without maxHeight the page scrolls: keep the bar on screen. With it, the bar sits under the scroller.
        !scroll && 'sticky bottom-0 z-10 rounded-b-card',
      )}
    >
      {summary.label != null && <span className="text-muted-foreground">{summary.label}</span>}
      {summary.items && summary.items.length > 0 && (
        <dl className="ml-auto flex flex-wrap items-baseline gap-x-6 gap-y-1">
          {summary.items.map((it, i) => (
            <div key={i} className="flex items-baseline gap-1.5">
              <dt className="text-muted-foreground">{it.label}:</dt>
              <dd className={cn('font-semibold tabular-nums', it.tone === 'danger' && 'text-danger-fg')}>
                {isFigure(it.value) ? formatCell(it.type ?? 'number', it.value, locale, it.currency) : it.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );

  return (
    <div
      {...rest}
      className={cn(
        'rounded-card border border-border bg-card',
        scroll ? 'flex flex-col overflow-hidden' : summaryBar ? undefined : 'overflow-auto',
        className,
      )}
      style={scroll ? { ...rest.style, maxHeight } : rest.style}
    >
      {bulkBar}
      {scroll ? (
        <div ref={scrollerRef} onScroll={windowed ? measure : undefined} className="min-h-0 flex-1 overflow-auto">
          {table}
        </div>
      ) : summaryBar ? (
        // The root must not scroll, or the sticky bar would stick to it instead of the page.
        <div className="overflow-auto rounded-t-[inherit]">{table}</div>
      ) : (
        table
      )}
      {cells && (
        <div aria-live="polite" className={status ? 'border-t border-border px-(--cell-px) py-1.5 text-label text-muted-foreground tabular-nums' : undefined}>
          {status}
        </div>
      )}
      {summaryBar}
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
 * Values are the raw `value()`s, not the custom cells. Text that could start a formula is prefixed with `'`.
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
        return esc(formulaSafe(formatCell(c.type === 'date' ? 'date' : 'text', v)));
      })
      .join(';'),
  );
  return (bom ? '﻿' : '') + [head, ...body].join('\r\n') + '\r\n';
}
