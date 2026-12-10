// Cell focus and ranges for DataTable's `cells` mode (RFC-0013): pure functions, Excel key habits.

export interface CellPos {
  row: number;
  col: number;
}

export interface CellRange {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));

/**
 * The cell a key moves to, or null when the key does not move. Arrows move one cell (Ctrl/⌘: to the edge),
 * Home/End to the row's ends (Ctrl/⌘: first/last cell), PageUp/PageDown by `page` rows.
 */
export function nextCell(
  at: CellPos,
  key: { key: string; ctrlKey?: boolean; metaKey?: boolean },
  size: { rows: number; cols: number; page?: number },
): CellPos | null {
  const lastRow = size.rows - 1;
  const lastCol = size.cols - 1;
  if (lastRow < 0 || lastCol < 0) return null;
  const ctrl = !!(key.ctrlKey || key.metaKey);
  const page = Math.max(1, size.page ?? 10);
  const { row, col } = at;
  switch (key.key) {
    case 'ArrowUp': return { row: ctrl ? 0 : clamp(row - 1, lastRow), col };
    case 'ArrowDown': return { row: ctrl ? lastRow : clamp(row + 1, lastRow), col };
    case 'ArrowLeft': return { row, col: ctrl ? 0 : clamp(col - 1, lastCol) };
    case 'ArrowRight': return { row, col: ctrl ? lastCol : clamp(col + 1, lastCol) };
    case 'Home': return ctrl ? { row: 0, col: 0 } : { row, col: 0 };
    case 'End': return ctrl ? { row: lastRow, col: lastCol } : { row, col: lastCol };
    case 'PageUp': return { row: clamp(row - page, lastRow), col };
    case 'PageDown': return { row: clamp(row + page, lastRow), col };
    default: return null;
  }
}

/** Keeps a position inside the grid after rows are filtered away; null when the grid is empty. */
export function clampCell(at: CellPos, rows: number, cols: number): CellPos | null {
  return rows > 0 && cols > 0 ? { row: clamp(at.row, rows - 1), col: clamp(at.col, cols - 1) } : null;
}

export function rangeOf(a: CellPos, b: CellPos): CellRange {
  return { top: Math.min(a.row, b.row), bottom: Math.max(a.row, b.row), left: Math.min(a.col, b.col), right: Math.max(a.col, b.col) };
}

export const inRange = (r: CellRange | null, row: number, col: number) =>
  !!r && row >= r.top && row <= r.bottom && col >= r.left && col <= r.right;

export const rangeSize = (r: CellRange) => (r.bottom - r.top + 1) * (r.right - r.left + 1);

/** A body slot when rows are windowed: a row index, or a spacer standing in for `rows` rows that are not drawn. */
export type Slot = number | { key: string; rows: number };

/**
 * Rows `start`..`end` (exclusive) of `count`, with spacers for the rest. `pinned` (the focused row) is drawn at its
 * place even outside the window, so focus and `aria-activedescendant` always point at a real element.
 */
export function windowSlots(start: number, end: number, count: number, pinned = -1): Slot[] {
  const out: Slot[] = [];
  const pad = (key: string, rows: number) => rows > 0 && out.push({ key, rows });
  const pin = pinned >= 0 && pinned < count && (pinned < start || pinned >= end) ? pinned : -1;
  if (pin >= 0 && pin < start) {
    pad('a', pin);
    out.push(pin);
    pad('b', start - pin - 1);
  } else pad('a', start);
  for (let i = start; i < end; i++) out.push(i);
  if (pin >= end) {
    pad('c', pin - end);
    out.push(pin);
    pad('d', count - pin - 1);
  } else pad('d', count - end);
  return out;
}
