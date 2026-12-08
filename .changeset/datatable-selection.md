---
"@agotasoft/ui": minor
"@agotasoft/create": minor
---

**Added**
- `DataTable`: rows with `onRowClick` or selection are keyboard operable (one Tab stop; Up/Down/Home/End, Enter opens, Space selects). See RFC-0005.
- `DataTable`: row selection with `selectedIds`, `onSelectionChange`, `rowLabel` and a bulk bar for `bulkActions`.
- `Messages`: new labels `selectRow`, `selectAll`, `selectedCount`, `clearSelection`. Code that builds a complete `Messages` object must add them.
- Starter: the invoice list recipe selects rows and exports them with "Excel'e aktar".
