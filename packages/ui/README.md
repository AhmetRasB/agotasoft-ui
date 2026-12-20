# @agotasoft/ui

React 19 components for dense business software (ERP, accounting, operations), built on Tailwind 4 and [`@agotasoft/tokens`](https://www.npmjs.com/package/@agotasoft/tokens). Turkish-first (`₺1.234,56`, `05.12.2026`, Turkish sorting and search), English built in.

**Docs and live examples: [ui.agotasoft.com](https://ui.agotasoft.com)** · [Source](https://github.com/AhmetRasB/agotasoft-ui) · [Changelog](https://github.com/AhmetRasB/agotasoft-ui/blob/main/packages/ui/CHANGELOG.md)

## Install

New project: `npx @agotasoft/create my-app`. In an existing Tailwind 4 project:

```bash
pnpm add @agotasoft/ui
```

```css
@import "@agotasoft/ui/fonts.css";   /* optional: Inter + Geist Mono */
@import "tailwindcss";
@import "@agotasoft/ui/styles.css";
```

Your project still uses Tailwind's default palette (`bg-blue-500`, a shadcn template)? Import `@agotasoft/ui/styles.compat.css` instead: it keeps the palette and works in any import order. With `@tailwindcss/postcss`, import the fonts from JS (`import '@agotasoft/ui/fonts.css'`).

```tsx
import { Button, DataTable, Money, formatDate } from '@agotasoft/ui';

<Button variant="primary" onClick={save}>Kaydet</Button>
<Money value="12345.6" />                {/* ₺12.345,60, decimal strings stay exact */}
```

## What's inside

- **Components:** Button, DataTable (sorting, totals, selection, CSV), Sheet, ConfirmDialog, CommandPalette, Combobox, DatePicker / DateRangePicker, FormField and form controls, FileUpload, Tabs, Pagination (numbered or cursor), Toasts, Banner, KpiCard, StatusChip, PageHeader, DocumentTotals, ActionBar, Sidebar, Menu, Avatar, MobileTabBar, Skeleton, Tooltip, EmptyState, Stepper.
- **Formatters:** `formatMoney`, `formatNumber`, `formatDate`, `formatDateTime`, Turkish `collator` and `searchKey`.
- **Locales:** Turkish by default; `LocaleProvider` for English or your own messages.
- **For AI agents:** `@agotasoft/ui/AGENTS.md` (rules), `components.json` and `llms.txt` (full catalog with props and guidance).
- **Lint:** `npx agotasoft-check src` or the ESLint plugin (`@agotasoft/ui/eslint`) flags raw colors, hand-made components and hand-formatted numbers.

Accessible by default (keyboard, screen reader, axe-checked in CI), density-aware (`<html data-density="compact">`), light theme only. Browsers: Chrome/Edge 111+, Safari 16.4+, Firefox 128+.

## Status

0.x: components marked `alpha` may change in any minor release, `beta` only with a migration note. Built for AgotaSoft's own products and open to everyone under the MIT license; outside issues and pull requests are not accepted. Releases are published from GitHub Actions with npm provenance; see [SECURITY.md](https://github.com/AhmetRasB/agotasoft-ui/blob/main/SECURITY.md).
