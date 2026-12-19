---
'@agotasoft/ui': patch
---

`toCsv` (DataTable CSV export) now guards text cells against spreadsheet formula injection like `toTsv` does: text starting with `=`, `+`, `-`, `@`, tab or CR is prefixed with `'`. Found by the new property-based tests (fast-check).
