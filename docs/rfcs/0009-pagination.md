# RFC-0009: Pagination

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09 as part of "seriden yap")
- **Date:** 2026-12-09
- **Type:** New component

## Problem

Server-side lists (invoices, transactions, audit logs) need page navigation with Turkish labels and number formats (ADR-0005, item 8). DataTable renders what it gets and has no paging.

## Proposal

```tsx
<Pagination page={page} pageSize={size} total={total}
  onPageChange={setPage} onPageSizeChange={(s) => { setSize(s); setPage(1); }} />
```

- Controlled and stateless: the page owns `page` (1-based), `pageSize` and `total`, ideally in the URL.
- Shows "1.312 kayıttan 101–125" (numbers via `formatNumber`), first and last page, the current page with one neighbour each side, gaps as "…" (at most 7 slots), previous/next, and a native page-size select when `onPageSizeChange` is set (`pageSizes`, default 25/50/100).
- Below `sm` the numbers collapse to "Sayfa 5 / 53".
- Current page filled with `foreground` (cobalt stays for primary actions).
- New built-in labels: `pagination`, `previousPage`, `nextPage`, `page`, `pageOf`, `recordRange`, `pageSize`.
- `pageItems(page, count)` is exported from the module for tests (not from the package root).

## Accessibility

- `nav` landmark named "Sayfalama"; page buttons named "Sayfa 3"; `aria-current="page"` on the current one; previous/next disabled at the ends; gaps are `aria-hidden`.
- Buttons, not links: the list is usually inside an app page whose URL the page updates; products that want links can wrap navigation themselves.

## Alternatives

- **Pagination inside DataTable:** couples display and data loading; many lists page on the server with their own query state.
- **Links (`href`) per page:** better for public, crawlable pages; ERP screens are app state. A `renderLink` prop can be added later like Sidebar's.
- **Infinite scroll:** loses position and footer totals; not for accounting lists.

## Impact

- `Pagination.js` about 1.5 kB gzip (budget 1.6 kB); `locale.js` budget 1.2 → 1.6 kB as the label set grows; package total budget 34.5 → 36.5 kB.
- `Messages` gains seven keys.
