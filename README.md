# agotasoft-ui

[![npm](https://img.shields.io/npm/v/@agotasoft/ui?label=%40agotasoft%2Fui)](https://www.npmjs.com/package/@agotasoft/ui)
[![CI](https://github.com/AhmetRasB/agotasoft-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/AhmetRasB/agotasoft-ui/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/AhmetRasB/agotasoft-ui/badge)](https://scorecard.dev/viewer/?uri=github.com/AhmetRasB/agotasoft-ui)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

AgotaSoft's design system: OKLCH design tokens, React components and a project starter. Built Turkish-first (`₺1.234,56`, `05.12.2026`, full ğ ş İ ı glyph coverage) but usable in any Tailwind 4 or plain-CSS project.

| Package | Description |
|---|---|
| [`@agotasoft/tokens`](packages/tokens) | Color, type, radius, shadow, motion and density tokens. Tailwind 4 `@theme`, plain CSS variables and JSON. Light theme only. |
| [`@agotasoft/ui`](packages/ui) | React 19 components (Tailwind 4). |
| [`@agotasoft/create`](packages/create) | `npx @agotasoft/create <dir>`: Vite + React 19 + Tailwind 4 + `@agotasoft/ui` starter. |

Decisions: [ADR-0001 core decisions](docs/adr/0001-core-decisions.md), [ADR-0002 open source and release](docs/adr/0002-open-source-and-release.md), [ADR-0003 governance and versioning](docs/adr/0003-governance-and-versioning.md), [ADR-0004 access for people and agents](docs/adr/0004-access-for-people-and-agents.md), [ADR-0005 component roadmap](docs/adr/0005-component-roadmap.md).

New here? [Your first screen in five minutes](docs/getting-started.md). Working on the system itself? [CONTRIBUTING](CONTRIBUTING.md).

> **Contributions and support:** This repository is developed for AgotaSoft's own needs and is open to everyone under the MIT license. Issues and pull requests from outside are not accepted and no support is provided. Releases may contain breaking changes throughout 0.x.

## Quick start

```bash
npx @agotasoft/create my-app
```

In an existing Tailwind 4 project:

```bash
pnpm add @agotasoft/ui
```

```css
@import "@agotasoft/ui/fonts.css";
@import "tailwindcss";
@import "@agotasoft/ui/styles.css";
```

`@agotasoft/ui` brings `@agotasoft/tokens` and the Inter / Geist Mono font packages with it; `fonts.css` is optional if you ship your own typefaces.

With `@tailwindcss/postcss` instead of `@tailwindcss/vite`, import the fonts from JS (`import '@agotasoft/ui/fonts.css'` in your entry file): the PostCSS plugin does not rewrite the font files' relative URLs, so a CSS `@import` silently drops them.

**Existing project with its own palette** (for example a shadcn template using `bg-blue-500`): `styles.css` resets Tailwind's default colors, which breaks those screens. Adopt gradually with the compat entry, next to your other imports (order does not matter):

```css
@import "tailwindcss";
@import "@agotasoft/ui/styles.compat.css";
/* your template's @theme inline { --color-primary: var(--primary); … } and :root { --primary: … } can stay */
```

It keeps the default palette and adds every token; names you share with the package (`primary`, `background`, `border`, `ring` …) take the token values, including through the template's shadcn variables (`--primary`, `--border` …). In the template's dark mode (`.dark`) its own values apply. One thing to delete by hand: a template `@theme` entry that sets a shared name to something else, typically `--font-sans: var(--font-geist-sans)`; `agotasoft-check` reports it (rule `compat-theme`). Move to `styles.css` once no screen needs the default palette.

Projects without Tailwind can use the variables only: `pnpm add @agotasoft/tokens`, then `@import "@agotasoft/tokens/tokens.vars.css";`.

Density is chosen with `<html data-density="compact | default | comfortable">`.

## Components

| Component | Status | Use |
|---|---|---|
| `Button` | beta | Actions; `primary` is the only cobalt one. |
| `StatusChip` | beta | Dot + text status badge (success, warning, danger, idle, info, ai). |
| `DataTable` | beta | Dense tables: Turkish-aware sorting, money/number/date columns, totals row, keyboard rows, row selection with bulk actions, density-aware rows; `toCsv()` for Excel. |
| `Sidebar` | beta | App navigation, two levels, router-agnostic via `renderLink`. |
| `KpiCard` | beta | Headline number with a colored change. |
| `Banner` | beta | Inline info, success, warning, danger and AI messages. |
| `Sheet` | beta | Side panel on a native modal `<dialog>`. |
| `Stepper` | beta | Progress through multi-step flows. |
| `CommandPalette` | beta | ⌘K menu with accent-insensitive Turkish search. |
| `EmptyState` | beta | What to show when there is nothing yet. |
| `MobileTabBar` | beta | Bottom navigation for phones. |
| `FormField`, `TextField`, `TextArea`, `Select` | alpha | Labelled form controls with hint, error and required state; height follows density. |
| `DatePicker`, `DateRangePicker` | alpha | Typed `05.12.2026` dates with a keyboard calendar; periods with report presets. ISO date values. |
| `FileUpload` | alpha | Drop zone plus a real button; type and size checks; progress and errors per file. |
| `Skeleton` | alpha | Loading placeholders in the content's shape; `DataTable loading` shows placeholder rows. |
| `Tooltip` | alpha | Short hint on hover and focus for icon-only buttons and truncated text. |
| `ConfirmDialog` | alpha | Asks before destructive actions: question, consequences, a named action; async and type-to-confirm. |
| `Combobox` | alpha | Searchable picker for long lists (customers, products, accounts); local or server search. |
| `Checkbox`, `Switch`, `RadioGroup` | alpha | Choices: submit-time yes/no, instant settings, one of a few. |
| `Pagination` | alpha | Server-side list navigation: record range, page numbers with gaps, page size. |
| `Tabs` | alpha | In-page sections of a record or settings page; arrow keys, Home/End. |
| `ToastProvider`, `useToast` | alpha | Short confirmations after an action, with optional undo (10 s countdown). |
| `LocaleProvider` | alpha | Locale and built-in labels for the whole app (Turkish by default, English built in). |
| `Money`, `Code`, `formatMoney`, `formatDate`, … | beta | `₺1.234,56`, `−₺1.234,56`, `05.12.2026 14:32`, mono codes. |

Status follows [ADR-0003](docs/adr/0003-governance-and-versioning.md): `alpha` may change in any minor, `beta` breaks only with a migration note, `stable` is proven in two or more products and breaks only after a deprecation period. Every component's when to use, when not, do/don't and accessibility notes are on its Storybook docs page.

## Recipes

`npx @agotasoft/create` includes four ready screens in `src/recipes/`: a list with filters and a detail sheet, a dashboard, a form with validation, and a multi-step flow with a destructive confirm. They also appear in Storybook under *Recipes/Screens*.

## AI agents and lint

- `@agotasoft/ui/AGENTS.md`: the rules in short bullets. The starter copies it and imports it from `CLAUDE.md`; copy it into existing projects.
- `@agotasoft/ui/components.json` and `@agotasoft/ui/llms.txt`: the full catalog (props, types, guidelines, examples) generated at build.
- `npx agotasoft-check src`: flags raw colors, hand-made versions of existing components, hand-formatted money or dates and, with `styles.compat.css`, template `@theme` entries that override a token.
- ESLint (flat config):

```js
import agotasoft from '@agotasoft/ui/eslint';
export default [agotasoft.configs.recommended];
```

## Support and budgets

Browsers: Chrome and Edge 111+, Safari and iOS 16.4+, Firefox 128+ (OKLCH and `color-mix()`). Interaction tests run in Chromium, Firefox and WebKit.

Size: every `dist` file and the total have a gzip budget in [`size-budget.json`](size-budget.json); `pnpm size` fails when one is exceeded.

Built-in labels (close buttons, "Toplam", empty texts) default to Turkish; every one can be overridden with a prop.

## Languages

Without setup everything is Turkish with `tr-TR` formats. Multi-language products wrap the app once:

```tsx
import { LocaleProvider } from '@agotasoft/ui';

<LocaleProvider locale="en-US" messages={{ close: t('Kapat') }}>   {/* messages: optional, e.g. from i18next */}
  <App />
</LocaleProvider>
```

`locale` drives number, money and date formats and sorting; English labels are built in, any label can come from your translations. Formatters take the same option: `formatMoney(v, { locale: 'en-US' })`. See [RFC-0001](docs/rfcs/0001-locale-provider.md). Icons are [Lucide](https://lucide.dev).

## Development

```bash
pnpm install
pnpm check            # raw-color lint, generated-file check, build, size budget, tests
pnpm typecheck        # packages, examples and the starter template
pnpm storybook        # http://localhost:6006
pnpm e2e              # Storybook: axe and visual regression (run pnpm storybook:build first)
pnpm e2e:update       # regenerate visual baselines in the Playwright Linux Docker image
pnpm changeset        # every PR that changes a package needs a changeset
pnpm glyphs           # Turkish glyph test page: http://127.0.0.1:4310
```

Contrast table: `CONTRAST_TABLE=1 pnpm --filter @agotasoft/tokens test`.

## Rules

- Colors come from tokens only. Hex, `rgb()`, `hsl()`, arbitrary Tailwind colors (`bg-[#…]`) and raw `oklch()` outside `packages/tokens` fail the lint (`pnpm lint`).
- Cobalt is used for exactly three things: the primary action, links and AI highlights.
- Every color pair passes WCAG 2.2 AA; nothing merges unless the contrast test passes.
