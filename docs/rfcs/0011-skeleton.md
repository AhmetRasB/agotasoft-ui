# RFC-0011: Skeleton and DataTable loading

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09 as part of "seriden yap")
- **Date:** 2026-12-09
- **Type:** New component, additive change to DataTable

## Problem

Loading states are spinners over the whole page or empty areas that jump when data arrives (ADR-0005, item 10). Tables show "Kayıt yok" while loading, which is wrong.

## Proposal

```tsx
<Skeleton className="h-8 w-40" label />  // one block, announces "Yükleniyor…" once
<Skeleton lines={3} />                     // text lines, last one shorter
<DataTable … loading loadingRows={5} />   // header stays, placeholder rows, aria-busy
```

- `Skeleton`: `bg-muted` bars with `animate-pulse`, off under `prefers-reduced-motion`. Shape by classes; `lines` for paragraphs.
- `label` (`true` for the built-in `loading` text, or a string) adds one visually hidden `role="status"`; all shapes are `aria-hidden`.
- `DataTable`: `loading` renders `loadingRows` placeholder rows (numeric columns right-aligned and shorter), hides the empty state and totals, and sets `aria-busy` on the table; the first placeholder carries the status text.

## Accessibility

- One announcement per region instead of one per bar; `aria-busy` tells assistive tech the table is updating.
- No motion with reduced motion (ADR-0001 D14).

## Alternatives

- **Spinner component:** blocks the layout and says nothing about the shape; buttons already show their own pending state.
- **Shimmer gradient:** decorative motion and a gradient (raw colors) against the token rules.

## Impact

- `Skeleton.js` well under 1.2 kB; `DataTable.js` +0.1 kB (budget 3.6 → 3.7 kB); package total budget 37.5 → 38.5 kB.
- Not breaking.
