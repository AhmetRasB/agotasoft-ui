# RFC-0014: PageHeader

- **Status:** Implemented
- **Author:** Claude (agotasoft-ui session), for ERP M6
- **Date:** 2026-12-19
- **Type:** New component

## Problem

Every ERP page starts with the template's `BreadcrumbComp`: a card with the title on the left and an English `Home / <title>` trail on the right (53 screens). The Stitch designs (Cariler, Mizan, Bugün) use one flat row instead: title, a muted count or scope, a status chip, and the page's actions on the right. ERP's Stitch alignment (slice 3) needs this row from the package so every product gets the same header.

## Proposal

```tsx
<PageHeader
  breadcrumbs={[{ label: 'Cari' }, { label: 'Cariler', href: '/cari' }]}
  title="Bursa Dokuma A.Ş."
  description="120.01.004"
  status={<StatusChip status="danger">Vadesi geçmiş</StatusChip>}
  actions={<Button>Ekstre</Button>}
  renderLink={routerLink}
/>
```

- `title` (required): the page's `h1`; `level={2}` for layouts that already have one.
- `breadcrumbs?: Crumb[]` (`{ label, href? }`): parents only, outermost first; the title is the last step. A crumb without `href` is plain text (module groups that are not pages).
- `description`: muted text after a thin divider. `status`: usually one StatusChip. `actions`: right-aligned, wraps on narrow screens.
- `renderLink`: the same `RenderLink` the Sidebar takes. Root takes div props (`data-testid`, `id`, `style`).
- New message `breadcrumb`: `Sayfa yolu` / `Breadcrumb`.

## Accessibility

Breadcrumb follows the APG breadcrumb pattern: `nav` with an accessible name and an ordered list; separators are `aria-hidden`. The current page is the heading, not a crumb, so no `aria-current` link is rendered. The title truncates; crumbs stay readable and wrap above it on narrow screens.

## Alternatives

- Compose in each product (heading + StatusChip + buttons): every product re-solves spacing, truncation and the breadcrumb landmark; ERP alone has 53 screens.
- A separate `Breadcrumb` component: no product needs a trail outside the page header yet; can be split out later without breaking `PageHeader`.

## Impact

- About 0.9 kB gzip (`PageHeader.js`) plus one message; budget total 48600 → 49300, `locale.js` 1800 → 1850.
- No new dependencies (lucide-react already used).

## Maturity

`beta`: ERP adopts it on 53 screens right away.
