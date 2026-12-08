# @agotasoft/ui

## 0.8.0

### Minor Changes

- 783d920: **Added**
  - `DataTable`: rows with `onRowClick` or selection are keyboard operable (one Tab stop; Up/Down/Home/End, Enter opens, Space selects). See RFC-0005.
  - `DataTable`: row selection with `selectedIds`, `onSelectionChange`, `rowLabel` and a bulk bar for `bulkActions`.
  - `Messages`: new labels `selectRow`, `selectAll`, `selectedCount`, `clearSelection`. Code that builds a complete `Messages` object must add them.
  - Starter: the invoice list recipe selects rows and exports them with "Excel'e aktar".

### Patch Changes

- @agotasoft/tokens@0.8.0

## 0.7.0

### Minor Changes

- 95d2ba5: **Added**
  - `Tabs`: new component (alpha). In-page sections with the WAI-ARIA tabs pattern; automatic or manual activation. See RFC-0004.

### Patch Changes

- @agotasoft/tokens@0.7.0

## 0.6.0

### Minor Changes

- d292d09: **Added**
  - `ToastProvider` and `useToast`: new component (alpha). Short confirmations with optional undo; one polite live region per app. See RFC-0003.
  - `Messages`: new `notifications` label (`Bildirimler` / `Notifications`). Code that builds a complete `Messages` object must add it.
  - Starter: `App` wraps in `ToastProvider`; the "Yeni cari" recipe confirms with a toast.

### Patch Changes

- @agotasoft/tokens@0.6.0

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

### Patch Changes

- Updated dependencies [5a88034]
  - @agotasoft/tokens@0.5.0

## 0.4.0

### Minor Changes

- 0e727b5: **Added**
  - `@agotasoft/ui`: component catalog for people and agents. `components.json` and `llms.txt` (props, types, guidelines, examples) ship in the package and are exported.
  - `@agotasoft/ui`: `AGENTS.md` with the rules for building screens; copy it into consuming projects.
  - `@agotasoft/ui`: `agotasoft-check` CLI and an ESLint flat-config plugin (`@agotasoft/ui/eslint`) that flag raw colors, hand-made versions of existing components and hand-formatted money or dates.
  - `@agotasoft/ui`, `@agotasoft/tokens`: `browserslist` field with the supported browsers (Chrome/Edge 111, Safari 16.4, Firefox 128).
  - `@agotasoft/create`: three recipe screens (list with filters and detail sheet, dashboard, multi-step flow with confirm), an app shell with Sidebar and MobileTabBar, `AGENTS.md` and `CLAUDE.md`, and a `lint` script.

### Patch Changes

- Updated dependencies [0e727b5]
  - @agotasoft/tokens@0.4.0

## 0.3.1

### Patch Changes

- a376435: `@agotasoft/create` no longer writes a version range that matches no published `@agotasoft/ui`. The three packages now share one version, so `create` always points at the matching `ui` and `tokens`.
- Updated dependencies [a376435]
  - @agotasoft/tokens@0.3.1

## 0.3.0

### Minor Changes

- 2d1a749: Core components: StatusChip, DataTable (with `toCsv`, `sortRows`, `columnTotal`), Sidebar, KpiCard, Banner, Sheet, Stepper, CommandPalette, EmptyState, MobileTabBar, Money and Code, plus Turkish formatters (`formatMoney`, `formatNumber`, `formatPercent`, `formatDate`, `formatDateTime`, `searchKey`, `collator`). Button now sizes Lucide icons inside it. Adds `lucide-react` as a dependency.

## 0.2.0

### Minor Changes

- d4accae: English codebase and docs. **Breaking:** the brand color tokens are renamed `kobalt` → `cobalt` (`--color-kobalt*` → `--color-cobalt*`, utilities `bg-kobalt` → `bg-cobalt`).
  
  `@agotasoft/ui` now depends on the Inter and Geist Mono font packages and ships `@agotasoft/ui/fonts.css`, so `pnpm add @agotasoft/ui` is the only install step. The starter template uses it and is now English.

### Patch Changes

- Updated dependencies [d4accae]
  - @agotasoft/tokens@0.2.0

## 0.1.0

### Minor Changes

- 8ca171c: Initial release: OKLCH tokens (light theme only), Button, `npx @agotasoft/create` project starter.

### Patch Changes

- Updated dependencies [8ca171c]
  - @agotasoft/tokens@0.1.0
