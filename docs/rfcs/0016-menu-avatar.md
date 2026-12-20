# RFC-0016: Menu and Avatar; Sidebar active frame and density

- **Status:** Implemented
- **Author:** Claude (agotasoft-ui session), for the ERP Stitch shell slice
- **Date:** 2026-12-20
- **Type:** New components and a Sidebar change

## Problem

The ERP shell slice (ERP PR 602) matched the Stitch shell (`s-cariler`, `stitch-genel-bakis`) with 0.18.0 and reported three gaps:

1. The current item in Stitch is framed in cobalt on a light tint. The Sidebar draws only the tint, and the bold weight is hard to see.
2. The Stitch shell is tighter than the Sidebar, whose spacing is fixed: rows are `h-8`, sections are `mt-4`, and header and footer are `py-3`. It does not follow density (D11).
3. The company switcher (avatar, name, up/down chevron) and the user menu in the footer have no components. ERP composed them in the slot with a native `<select>`, which cannot show an avatar and trips the ERP UI lint (`lint:ui`, native select).

## Proposal

**Sidebar**
- The current item gets `border-primary bg-accent font-medium`. Every row has a transparent border, so the frame does not shift the text.
- The text stays in the foreground colour, although Stitch draws it in cobalt. Cobalt 13 px text on the accent tint fails WCAG AA contrast (axe, D15), and the ADR wins over the Stitch screen.
- Spacing follows density through existing tokens; no new token is added:

| | Compact | Default | Comfortable |
|---|---|---|---|
| Row height (`--control-h`) | 28 | 32 | 36 |
| Header and footer padding (`--cell-px`) | 8 | 12 | 16 |
| Section gap (`--cell-px` + 4) | 12 | 16 | 20 |

  The default density keeps today's sizes, so apps that don't set a density see only the new frame.

**Avatar**

```tsx
<Avatar name="Agota Tekstil A.Ş." />      // "AT", role img, named
<Avatar name="Ahmet R." size="sm" aria-hidden />
```

- Initials come from the first letters of the first two words, in Turkish upper case. An optional `src` falls back to the initials if it fails to load.
- Sizes are 20, 24 and 32 px. The corner is the badge radius (4 px). Colours are neutral (muted background, border, foreground text).
- There are no per-person hues: D1 allows no colour beyond the tokens.

**Menu** (WAI-ARIA APG menu button)

```tsx
<Menu
  variant="block"
  label="Şirket: Agota Tekstil A.Ş."
  trigger={<><Avatar name="Agota Tekstil A.Ş." aria-hidden /><span>Agota Tekstil A.Ş.</span></>}
  items={companies.map((c) => ({ id: c.id, label: c.name, checked: c.id === current, onSelect: () => switchTo(c.id) }))}
/>
<Menu variant="ghost" side="top" trigger={…} items={[{ id: 'profile', label: 'Profil' }, { separator: true }, { id: 'logout', label: 'Çıkış yap', danger: true }]} />
```

- **Variants:**
  - `button` fits its content.
  - `block` is full width with an up/down chevron, for switchers.
  - `ghost` has no border, for the user menu.
- **Placement:** `align` (`start`, `end`) and `side` (`bottom`, `top`).
- **Choice items:** if any item has `checked`, every item becomes `menuitemradio`, and the checked one shows a cobalt tick. Opening the menu focuses the checked item.
- **Keyboard (APG):**
  - Enter, Space or ArrowDown opens the menu; ArrowUp opens it on the last item.
  - Arrows wrap; Home and End jump to the ends; a letter jumps to the next item starting with it.
  - Escape closes the menu and returns focus to the trigger; Tab closes it.
  - A click outside closes it.
- **Shadow:** the popup has the popover shadow. That is allowed because it is a `role="menu"` overlay (D12, design audit).

## Not included

- **Submenus and checkboxes:** no screen needs them yet.
- **Collision detection:** the popup is placed by `side` and `align`. This is enough in the shell, because the footer menu opens upward.
- **Links as items:** `onSelect` calls the router. A `renderLink` per item can come when a screen needs middle-click on an item.

## Alternatives

- **Radix or another headless library:** the package has no runtime dependency besides lucide (ADR-0003 size budget), and Combobox and CommandPalette are already hand-written against APG.
- **Extend Select with an avatar:** a native select cannot render one, and a choice of company is navigation, not form input.

## Testing

- **Markup tests:** Avatar initials, Turkish casing and image fallback; Menu closed markup and trigger ARIA; Sidebar active frame and density classes.
- **Storybook stories:** each story gets axe, visual and design-audit checks. The stories are Menu default, Menu company switcher, and Sidebar with a switcher and a user menu.
- **Playwright interactions:** open with the keyboard, then arrows, wrap, type-ahead, Escape focus return, choice focus, and outside click.
