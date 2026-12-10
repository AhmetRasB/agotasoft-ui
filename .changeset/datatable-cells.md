---
'@agotasoft/ui': minor
---

DataTable `cells` (RFC-0013 phase 2): spreadsheet keys for desk screens. The table becomes an ARIA grid with one focused cell:

- Arrows, Home/End and PageUp/PageDown move; with Ctrl/⌘ they jump to the edge.
- Shift extends a range, Ctrl/⌘+A selects all and Esc collapses the range.
- Ctrl/⌘+C copies the range as TSV that Excel pastes as numbers (`-1234,5`), with a formula guard.
- The range's cell count and sum show in a live status line under the table ("4 hücre · Toplam ₺425,95").
- Enter or double click calls `onRowClick`, and Space selects the row.

New exports: `toTsv`, `rangeTotal`, `nextCell`, `rangeOf`, `clampCell`. New messages: `cellCount`, `rangeSum`, `cellsCopied`, `copyFailed`.
