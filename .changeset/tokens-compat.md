---
'@agotasoft/tokens': minor
'@agotasoft/ui': minor
---

New gradual-adoption entry for projects that still use Tailwind's default palette (for example a shadcn template): `@agotasoft/ui/styles.compat.css` (and `@agotasoft/tokens/tokens.compat.css`) adds every token without resetting the default colors. `fonts.css` and the README now say to import the fonts from JS when using `@tailwindcss/postcss`, which drops the font files from a CSS `@import`.
