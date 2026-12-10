---
'@agotasoft/ui': minor
---

DataTable for desk screens, phase 1 (RFC-0013):

- `search`: controlled text; shows rows where every word appears in a column's shown or raw text (`1.234,56` and `1234,56` both match). Case, accents and Turkish İ/ı are ignored. Totals and "select all" then cover the matching rows; no matches reads "Eşleşen kayıt yok" (new message `noMatches`). Columns can opt out with `searchable: false`. New helper `filterRows` for exporting what is shown.
- `maxHeight`: the table scrolls inside its frame; the header and totals row stay visible, the bulk bar stays above.
- `stickyFirstColumn`: the first column (and the checkbox column) stays while scrolling sideways.
