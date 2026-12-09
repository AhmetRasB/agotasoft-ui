---
'@agotasoft/ui': minor
---

Exact decimal-string amounts: `formatMoney`, `formatNumber` and `Money` accept `"12345678901234567.89"` and format it without passing through a float. DataTable money and number columns accept decimal strings: totals are exact (returned as a decimal string when any value is a string), sorting is numeric and CSV keeps every digit. Amounts that round to zero never show a minus. New type `DecimalValue`.
