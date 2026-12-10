---
'@agotasoft/ui': minor
---

DataTable windowing (RFC-0013 phase 3): with `maxHeight` and more than `virtualizeFrom` rows (default 200), only the visible rows are drawn, plus 8 above and below. Spacer rows keep the scrollbar honest.

- Sorting, search, totals and the `cells` keys still cover every row.
- The focused row or cell is always drawn.
- `aria-rowcount` and `aria-rowindex` give the real size and position.

10,000 rows first render in 40–120 ms in Chromium, WebKit and Firefox.

New helper `windowSlots`. Rows by keyboard now focus the next row after it is drawn, so they work in windowed tables too.
