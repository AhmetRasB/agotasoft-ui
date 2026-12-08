# RFC-0010: Tooltip

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09 as part of "seriden yap")
- **Date:** 2026-12-09
- **Type:** New component

## Problem

Icon-only buttons in toolbars and table rows have an `aria-label` but nothing for sighted mouse users, and truncated cells hide their full text (ADR-0005, item 9). Products use the `title` attribute, which is slow, unstyled, not shown on focus and read inconsistently.

## Proposal

```tsx
<Tooltip content="Excel'e aktar">
  <Button variant="ghost" size="sm" aria-label="Excel'e aktar"><Download /></Button>
</Tooltip>
```

- Wraps one element; adds `aria-describedby` to it unless the content repeats its `aria-label`.
- Shows on keyboard focus at once and on pointer hover after `delay` (400 ms); not on touch.
- `side` `top` (default) or `bottom`; CSS positioning inside an inline wrapper (no portal, no measuring). Inverted colors (`foreground` / `background`), `text-label`, max 16rem.
- No dependency, no new labels.

## Accessibility (WCAG 1.4.13 Content on hover or focus)

- **Dismissible:** Escape hides it without moving focus.
- **Hoverable:** transparent padding bridges the gap, so the pointer can move onto the tooltip without it closing.
- **Persistent:** it stays until the pointer leaves, focus leaves or Escape.
- `role="tooltip"`; never the only place for essential information (guidelines, `AGENTS.md`).

## Alternatives

- **`title` attribute:** see Problem.
- **Floating UI / Popper:** collision handling and portals for 3–10 kB. Tooltips here are short and mostly in toolbars; flipping can be added when a product hits an edge.

## Impact

- `Tooltip.js` under 1.2 kB gzip; package total budget 36.5 → 37.5 kB.
- Not breaking. Known limit: inside `overflow: hidden` containers near the edge it can be clipped.
