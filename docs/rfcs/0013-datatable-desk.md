# RFC-0013: DataTable for desk screens (ledger, trial balance, statements)

- **Status:** Implemented (phase 1 in 0.11, phase 2 in 0.12, phase 3 in 0.13)
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-10: "#2622 DataTable RFC'sine başla, yavaş yavaş MVP'den kapsamlı ana ürüne çevir")
- **Date:** 2026-12-10
- **Type:** Change to a beta component (additive, in phases)

## Problem

ERP desk screens (journal, trial balance, account statement, stock movements) run on the ERP's own `ErpDataGrid` (ERP ADR-0082, Brain #2456) because `DataTable` lacks what those screens need (Brain #2622, from the ERP ADR-0095 comparison):

1. thousands of rows (10,000 in a year's journal) without freezing the page;
2. cell focus and 2-D arrow keys, as in Excel;
3. a cell range (Shift+arrows) copied to the clipboard as TSV (Ctrl/⌘+C) that pastes into Excel;
4. the sum of the money cells in the selected range;
5. a frozen first column, and header and totals that stay visible while scrolling;
6. exact decimal-string amounts (**done** in 0.10.0, PR #32);
7. built-in search that ignores case and Turkish dotted/dotless i.

Until these exist the ERP keeps two tables, and every product that grows a ledger screen will copy `ErpDataGrid`. The goal is that `ErpDataGrid` can be deleted.

## Proposal

One component, grown in phases. Each phase is a minor release, keeps the earlier API, and is usable on its own. A table that uses none of the new props renders exactly as today.

### Phase 1: desk layout and search (0.11)

```tsx
<DataTable
  caption="Yevmiye"
  columns={columns}
  rows={rows}
  rowId={(r) => r.id}
  maxHeight={560}            // scrolls inside; header and totals stay visible
  stickyFirstColumn          // the first column stays while scrolling sideways
  search={query}             // controlled; rows whose shown text matches
/>
```

- `maxHeight` (number of px or CSS length): the table scrolls inside its frame. The header is already sticky; the totals row (`tfoot`) becomes sticky at the bottom.
- `stickyFirstColumn`: the first data column (after the checkbox column, which sticks with it) stays at the left with the card background and a right border.
- `search`: the page owns the text field (it decides where it sits and debounces it). A row matches when every word of the query is found in the text of some column, compared with `searchKey` (case, accents and İ/ı/I/i ignored, so `ISTANBUL`, `istanbul` and `İstanbul` all match). The searched text is what the cell shows for typed columns (`₺1.234,56`, `05.12.2026`) plus the raw value, so `1234,56` and `1.234,56` both match. A column can opt out with `searchable: false`.
- While `search` is set, totals sum the matching rows, the header checkbox acts on matching rows (as it does today with "shown" rows) and the empty state reads "Eşleşen kayıt yok" (new message `noMatches`).
- Exported helper `filterRows(rows, columns, query, locale)` so `toCsv` can export what is shown.

### Phase 2: cell grid (0.12)

```tsx
<DataTable ... cells />   // role="grid", cell focus, ranges, copy, range sum
```

- `cells` turns the table into an ARIA grid: one Tab stop, `aria-activedescendant` on the focused cell, so focus never leaves the scrolling element.
- Keys (Excel habits, as in `ErpDataGrid`):
  - arrows move one cell; Ctrl/⌘+arrow jumps to the edge;
  - Home/End go to the row's first/last cell; Ctrl/⌘+Home/End go to the first/last cell;
  - PageUp/PageDown move by a screen;
  - Shift with any of these extends the range; Ctrl/⌘+A selects everything; Esc collapses to the focused cell;
  - Ctrl/⌘+C copies the range as TSV;
  - Enter calls `onRowClick` for the focused row.
- Mouse: click focuses a cell; Shift+click extends.
- TSV: numbers as `1234,56` in the locale's decimal style without grouping and with a plain minus (Excel parses them as numbers); dates as `05.12.2026`; cells that start with `= + - @` and are not numbers are prefixed with `'` (formula injection, same rule as `toCsv`).
- Status bar under the table while the range has more than one cell: `4 hücre · Toplam ₺12.345,67` (sum of money cells; number cells when no money). Polite live region; the copy result is announced too ("12 hücre kopyalandı").
- Row selection (`onSelectionChange`) and `cells` can be combined: the checkbox column is not part of the grid range, Space toggles the focused cell's row.
- Exported pure helpers for tests and other grids: `nextCell`, `rangeOf`, `clampCell`, `toTsv`, `rangeTotal`.
- Double click also opens the row; a single click only focuses the cell.
- New messages: `cellsCopied`, `copyFailed`, `cellCount`, `rangeSum`.

### Phase 3: many rows (0.13)

```tsx
<DataTable ... maxHeight={560} rows={journal /* 10,000 */} />
```

- With `maxHeight` set and more than `virtualizeFrom` rows (default 200), only the visible rows plus 8 above and below are rendered; spacer rows keep the scrollbar honest.
- Fixed row height: the height is measured from the first rendered row, so it follows `data-density`. Cells must not wrap (they already use `whitespace-nowrap`).
- In `cells` mode the focused row is always rendered, even when scrolled away, so `aria-activedescendant` always points at a real element (the `ErpDataGrid` approach).
- `aria-rowcount` / `aria-rowindex` tell screen readers the real size and position.
- Sorting, search and totals run over all rows; only drawing is windowed.
- Target: first paint under 1 s and smooth scrolling with 10,000 rows × 8 columns on a mid-range laptop, measured in Storybook (`DataTable/Journal10k` story) and recorded in the PR.
- Measured in CI's Playwright image (story render to commit, 10,000 rows sorted by account name, `cells`, sticky first column): chromium 38 ms, webkit 64 ms, firefox 120 ms; about 40 rows in the DOM at any scroll position. Keyboard row focus also moved to the same mechanism: the next row is focused after it is drawn.

### Later (each its own RFC, when a product asks)

Column resizing, hiding and reordering with saved layouts; multi-column sort; grouping with subtotals; server-side sort and search hooks for lists too large for the client; `.xlsx` export; editable cells. These are listed so the phases above do not paint them into a corner: column state stays keyed by `Column.id`, and sort, search and windowing stay separate steps over the row list.

## Accessibility

- Phases 1 and 3 keep the plain `<table>` semantics; screen readers read it as a table.
- Phase 2 follows the APG data grid pattern: `role="grid"`, `role="row"`, `role="gridcell"` / `columnheader`, `aria-activedescendant`, `aria-selected` on cells in the range, `aria-multiselectable`. Header sort buttons stay real buttons, reached with Tab before the grid; keys pressed on them are ignored by the grid.
- The focused cell has a 2 px ring; cells in the range use `bg-accent` (no new colors).
- Phase 3 sets `aria-rowcount` and per-row `aria-rowindex` so position is announced correctly with windowing.

## Alternatives

- **Keep `ErpDataGrid` in the ERP only:** every other product would copy it; the package already owns sorting, totals, decimals and locale.
- **Separate `DataGrid` component:** two APIs for the same column definitions, two sets of totals and sorting. One component with opt-in props keeps simple lists simple.
- **TanStack Table / TanStack Virtual:** adds runtime dependencies (ADR-0003) for what is a few pure functions over a row array. The ERP's own spike (ERP ADR-0082) reached the same conclusion for windowing; revisit only if variable row heights become necessary.
- **Uncontrolled search with a built-in field:** pages place the field differently (toolbar, filter sheet) and often combine it with server filters; a controlled string is the smaller API.

## Impact

- Size: `DataTable.js` budget 3.9 kB gzip today. Estimates: phase 1 +0.4 kB, phase 2 +1.6 kB, phase 3 +0.6 kB; the budget is raised per phase in the implementation PR with the measured number.
- No new dependencies.
- Not breaking. New `Messages` keys are added per phase; code that builds a complete `Messages` object must add them (same as RFC-0005).
- ERP migration: after phase 3, the ERP replaces `ErpDataGrid` screen by screen (ERP side, ADR-0095), then deletes it.

## Maturity

`DataTable` stays `beta`. The new props are documented as `alpha` in the guidelines until the ERP runs a desk screen on them; then they share the component's status.

## Follow-up: 0.14 (ERP adoption)

Replacing ERP's ErpDataGrid showed two gaps that blocked 6 of its 9 tables:

- **Rows from the server** (#2840): carried-forward, opening/closing balance and "Toplam (sunucu)" lines. They are now `pinnedTop`/`pinnedBottom`. They sit in `thead`/`tfoot`, so they stay sticky with the header and totals without any extra layout code.
- **Sort kept in the URL** (#2841): now `sort`, `onSortChange` and `manualSort`.

Three small additions came with them: root props, column `width`, and money `currency`.

## Ek (19 Ara 2026): özet çubuğu

ERP Stitch ekranları (Cariler, Mizan, fatura listeleri) altta yapışık bir toplam çubuğu istiyor. Bu çubuk sütun toplamı değil: satır sayısı ve birkaç önemli rakam gösteriyor ("Ara toplam (9 cari) · Vadesi geçen · Net bakiye").

`summary?: { label?, items?: { label, value, type?, currency?, tone? }[] }` çubuğu satırların altına çizer.

- `maxHeight` yoksa çubuk `sticky bottom-0` olur ve sayfa ya da uygulama paneli kayarken ekranın altında kalır. Bunun için kök kaydırmayı bırakır; yatay kaydırmayı iç sarmalayıcı üstlenir. `summary` verilmeyen tablolarda yapı değişmez.
- `maxHeight` varsa çubuk kaydırıcının altında sabit durur.

Sütuna hizalı toplamlar için yine `total: true` ya da `pinnedBottom` kullanılır. Mizan gibi tam yükseklik masa ekranları `maxHeight` ile toplamı görünür tutar.
