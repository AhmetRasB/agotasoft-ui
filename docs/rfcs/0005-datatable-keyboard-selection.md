# RFC-0005: DataTable rows by keyboard, selection and bulk actions

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09: "DataTable klavye ve seçim ile devam et")
- **Date:** 2026-12-09
- **Type:** Change to a beta component (additive)

## Problem

`onRowClick` rows are mouse-only (ADR-0005, item 4; an accessibility gap noted in the DataTable guidelines). ERP lists need to act on several records at once (export, approve, send reminders), and products build their own checkbox columns.

## Proposal

```tsx
<DataTable
  caption="Açık faturalar"
  columns={columns}
  rows={rows}
  rowId={(r) => r.id}
  onRowClick={open}                 // rows become focusable; Enter opens
  selectedIds={ids}                 // controlled
  onSelectionChange={setIds}        // adds the checkbox column; Space selects
  rowLabel={(r) => r.number}        // "Seç: FŞ-2026-0142"
  bulkActions={<Button size="sm" variant="secondary">Hatırlatma gönder</Button>}
/>
```

- **Keyboard rows** (with `onRowClick` or selection): roving tabindex, so the body is one Tab stop. Up/Down, Home/End move; Enter calls `onRowClick`; Space toggles selection. Keys typed in a cell's own button or link are ignored by the row.
- **Selection:** controlled only (`selectedIds` + `onSelectionChange`), so it survives sorting, filtering and pagination and the page decides when to clear it. The header checkbox selects or clears the *shown* rows and is mixed when some are selected; ids that are not shown stay selected.
- **Bulk bar:** above the table while something is selected: "3 seçili", `bulkActions`, and "Seçimi kaldır".
- Selected rows use `bg-accent`; checkboxes share `Checkbox`'s look (neutral, D1).
- New built-in labels: `selectRow` (`Seç:`), `selectAll` (`Tümünü seç`), `selectedCount` (`{count} seçili`), `clearSelection` (`Seçimi kaldır`).

## Accessibility

- Row checkboxes have names from `rowLabel` (default: first column value) and `tabIndex=-1`: the row takes Space, so a 50-row table is not 50 Tab stops. In browse mode screen readers still reach and toggle them.
- Header checkbox exposes the mixed state (`indeterminate`).
- The bulk bar is a polite live region, so the count is announced.
- Guidelines still ask for a link or button in the row: browse-mode screen-reader users do not land on rows.

## Alternatives

- **ARIA grid (`role="grid"`, cell navigation):** right for spreadsheet editing, too heavy for lists and changes how screen readers read tables. Rows stay a plain table.
- **Uncontrolled selection:** simpler for demos, but every real use needs the ids for the action and must clear them after; controlled avoids a second API.
- **Shift+click ranges:** useful, deferred until a product asks.

## Impact

- `DataTable.js` 2.7 → 3.5 kB gzip (budget 3.6 kB); package total budget 24 → 25 kB.
- Not breaking: without the new props the markup is unchanged. `Messages` gains four keys; code that builds a complete `Messages` object must add them.
- Starter: the invoice list recipe gains selection with an "Excel'e aktar" bulk action (`toCsv`).
