# @agotasoft/tokens

AgotaSoft design tokens: OKLCH colors (contrast-checked), type scale, radius, shadow, motion and density. Light theme only.

**Docs: [ui.agotasoft.com](https://ui.agotasoft.com)** · [Source](https://github.com/AhmetRasB/agotasoft-ui) · Components: [`@agotasoft/ui`](https://www.npmjs.com/package/@agotasoft/ui)

```bash
pnpm add @agotasoft/tokens
```

| File | Use |
|---|---|
| `tokens.css` | Tailwind 4 `@theme`: `bg-primary`, `text-muted-foreground`, `bg-success-bg` … Resets Tailwind's default palette so only tokens exist. |
| `tokens.compat.css` | Same tokens, palette kept: gradual adoption in an existing project (shadcn variables are bound too, any import order). |
| `tokens.vars.css` | Plain `:root` CSS variables for projects without Tailwind. |
| `tokens.json` | Source of truth (W3C design-token format) for other platforms. |

```css
@import "tailwindcss";
@import "@agotasoft/tokens/tokens.css";
```

Density: `<html data-density="compact | default | comfortable">` changes control heights and spacing. Motion respects `prefers-reduced-motion`.

MIT license. Published from GitHub Actions with npm provenance.
