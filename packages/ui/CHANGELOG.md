# @agotasoft/ui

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
