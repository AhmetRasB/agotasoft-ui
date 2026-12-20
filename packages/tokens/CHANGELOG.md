# @agotasoft/tokens

## 0.20.0

No changes in this release.

## 0.19.1

No changes in this release.

## 0.19.0

No changes in this release.

## 0.18.1

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.1

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.0

No changes in this release.

## 0.13.1

No changes in this release.

## 0.13.0

No changes in this release.

## 0.12.0

No changes in this release.

## 0.11.0

No changes in this release.

## 0.10.2

### Patch Changes

- 1a87b22: The npm pages now have a README (install, usage, what's inside) and the packages carry a license file, keywords, author and the docs link (ui.agotasoft.com). `@agotasoft/ui/eslint` and `@agotasoft/ui/lint` ship TypeScript declarations.

## 0.10.1

### Patch Changes

- 7f611f5: `styles.compat.css` (and `tokens.compat.css`) now work wherever they are imported. A shadcn template keeps its `@theme inline { --color-primary: var(--primary) … }` block after the imports, which used to win over the tokens; the compat entry now also sets the shadcn variables (`--primary`, `--border` …) to the token values, with a selector that beats the template's `:root` and steps aside in its `.dark` mode. A template `@theme` entry that sets a shared name to anything else (typically `--font-sans: var(--font-geist-sans)`) still wins, so the new `compat-theme` rule in `agotasoft-check` and the ESLint plugin reports it.

## 0.10.0

### Minor Changes

- 2e520d2: New gradual-adoption entry for projects that still use Tailwind's default palette (for example a shadcn template): `@agotasoft/ui/styles.compat.css` (and `@agotasoft/tokens/tokens.compat.css`) adds every token without resetting the default colors. `fonts.css` and the README now say to import the fonts from JS when using `@tailwindcss/postcss`, which drops the font files from a CSS `@import`.

## 0.9.1

No changes in this release.

## 0.9.0

No changes in this release.

## 0.8.0

No changes in this release.

## 0.7.0

No changes in this release.

## 0.6.0

No changes in this release.

## 0.5.0

### Minor Changes

- 5a88034: **Added**
  - `FormField`, `TextField`, `TextArea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`: form controls (alpha, RFC-0002). `FormField` links label, hint and error to its control; `useFieldProps` lets custom controls do the same.
  - `LocaleProvider`, `useLocale`, `tr`, `en`: one place for the locale and built-in labels (alpha, RFC-0001). Without a provider nothing changes.
  - Formatters take a `locale` option; `getCollator(locale)` joins `collator`. `DataTable`, `Money`, `KpiCard` and `CommandPalette` follow the provider's locale.
  - `agotasoft-check` and the ESLint plugin now also flag raw `<input>`, `<select>` and `<textarea>` (`prefer-components`; hidden and file inputs are allowed). The CLI exits 1 on any finding, so projects with raw form controls will see new findings.
  - `@agotasoft/create`: "Yeni cari" recipe, a form with validation on submit that focuses the first invalid field.
  
  **Fixed**
  - `formatMoney` shows the currency symbol (`₺`) in every locale instead of the ISO code (`TRY`) outside Turkish.

## 0.4.0

### Minor Changes

- 0e727b5: **Added**
  - `@agotasoft/ui`: component catalog for people and agents. `components.json` and `llms.txt` (props, types, guidelines, examples) ship in the package and are exported.
  - `@agotasoft/ui`: `AGENTS.md` with the rules for building screens; copy it into consuming projects.
  - `@agotasoft/ui`: `agotasoft-check` CLI and an ESLint flat-config plugin (`@agotasoft/ui/eslint`) that flag raw colors, hand-made versions of existing components and hand-formatted money or dates.
  - `@agotasoft/ui`, `@agotasoft/tokens`: `browserslist` field with the supported browsers (Chrome/Edge 111, Safari 16.4, Firefox 128).
  - `@agotasoft/create`: three recipe screens (list with filters and detail sheet, dashboard, multi-step flow with confirm), an app shell with Sidebar and MobileTabBar, `AGENTS.md` and `CLAUDE.md`, and a `lint` script.

## 0.3.1

### Patch Changes

- a376435: `@agotasoft/create` no longer writes a version range that matches no published `@agotasoft/ui`. The three packages now share one version, so `create` always points at the matching `ui` and `tokens`.

## 0.2.0

### Minor Changes

- d4accae: English codebase and docs. **Breaking:** the brand color tokens are renamed `kobalt` → `cobalt` (`--color-kobalt*` → `--color-cobalt*`, utilities `bg-kobalt` → `bg-cobalt`).
  
  `@agotasoft/ui` now depends on the Inter and Geist Mono font packages and ships `@agotasoft/ui/fonts.css`, so `pnpm add @agotasoft/ui` is the only install step. The starter template uses it and is now English.

## 0.1.0

### Minor Changes

- 8ca171c: Initial release: OKLCH tokens (light theme only), Button, `npx @agotasoft/create` project starter.
