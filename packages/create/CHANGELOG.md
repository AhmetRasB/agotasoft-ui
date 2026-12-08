# @agotasoft/create

## 0.3.1

### Patch Changes

- a376435: `@agotasoft/create` no longer writes a version range that matches no published `@agotasoft/ui`. The three packages now share one version, so `create` always points at the matching `ui` and `tokens`.

## 0.2.1

### Patch Changes

- e731a2d: Fix `npx @agotasoft/create <dir>` doing nothing: the CLI check now compares real paths, because npx runs the bin through a symlink.

## 0.2.0

### Minor Changes

- d4accae: English codebase and docs. **Breaking:** the brand color tokens are renamed `kobalt` → `cobalt` (`--color-kobalt*` → `--color-cobalt*`, utilities `bg-kobalt` → `bg-cobalt`).
  
  `@agotasoft/ui` now depends on the Inter and Geist Mono font packages and ships `@agotasoft/ui/fonts.css`, so `pnpm add @agotasoft/ui` is the only install step. The starter template uses it and is now English.

## 0.1.0

### Minor Changes

- 8ca171c: Initial release: OKLCH tokens (light theme only), Button, `npx @agotasoft/create` project starter.
