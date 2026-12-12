---
'@agotasoft/ui': minor
---

DataTable: rows pinned above and below, controlled sort, and small additions needed by ERP's ErpDataGrid (#2840, #2841).

- **Pinned rows.** `pinnedTop` and `pinnedBottom` (`PinnedRow[]`) hold carried-forward, opening/closing balance and totals from the server. Values are keyed by column id and formatted like that column. `label` spans the leading columns that have no value. Pinned rows stay in view while scrolling, are not sorted, searched, selected or summed, and are counted in the row indexes when the table is windowed. `pinnedBottom` comes after the `total` row.
- **Controlled sort.** `sort` (`SortState | null`) and `onSortChange` keep the sort outside the table, for example in the URL (`?sort=-docDate`). With `manualSort`, the rows keep the server's order and the header still shows the sort.
- **Small additions:**
  - Props such as `data-testid`, `id` and `style` go to the outer element.
  - Columns take a `width`.
  - Money columns take a `currency`, used in cells, totals and the range sum.
  - `formatCell` takes an optional currency.
