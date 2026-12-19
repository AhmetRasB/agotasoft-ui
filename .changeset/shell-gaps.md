---
'@agotasoft/ui': minor
---

Shell additions for ERP (Brain #2995–#2997):
- `CommandPalette`: controlled search with `query` / `onQueryChange` (called with `''` on open), `manualFilter` for server-filtered `commands`, and `loading` (shows the loading text, sets `aria-busy`).
- `Sidebar`: `locked` items with `lockedReason` — shown with a lock icon, not a link, `aria-disabled`, reason read by screen readers (new message `locked`: `Kilitli` / `Locked`).
- `MobileTabBar`: `href` is optional; an item with `onSelect` and no `href` renders as a button (action tabs like Daha fazla or Ara).
