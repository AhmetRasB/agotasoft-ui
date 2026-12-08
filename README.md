# agotasoft-ui

AgotaSoft's design system: OKLCH design tokens, React components and a project starter. Built Turkish-first (`₺1.234,56`, `05.12.2026`, full ğ ş İ ı glyph coverage) but usable in any Tailwind 4 or plain-CSS project.

| Package | Description |
|---|---|
| [`@agotasoft/tokens`](packages/tokens) | Color, type, radius, shadow, motion and density tokens. Tailwind 4 `@theme`, plain CSS variables and JSON. Light theme only. |
| [`@agotasoft/ui`](packages/ui) | React 19 components (Tailwind 4). |
| [`@agotasoft/create`](packages/create) | `npx @agotasoft/create <dir>`: Vite + React 19 + Tailwind 4 + `@agotasoft/ui` starter. |

Decisions: [ADR-0001 core decisions](docs/adr/0001-core-decisions.md), [ADR-0002 open source and release](docs/adr/0002-open-source-and-release.md).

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

Projects without Tailwind can use the variables only: `pnpm add @agotasoft/tokens`, then `@import "@agotasoft/tokens/tokens.vars.css";`.

Density is chosen with `<html data-density="compact | default | comfortable">`.

## Components

| Component | Use |
|---|---|
| `Button` | Actions; `primary` is the only cobalt one. |
| `StatusChip` | Dot + text status badge (success, warning, danger, idle, info, ai). |
| `DataTable` | Dense tables: Turkish-aware sorting, money/number/date columns, totals row, density-aware rows; `toCsv()` for Excel. |
| `Sidebar` | App navigation, two levels, router-agnostic via `renderLink`. |
| `KpiCard` | Headline number with a colored change. |
| `Banner` | Inline info, success, warning, danger and AI messages. |
| `Sheet` | Side panel on a native modal `<dialog>`. |
| `Stepper` | Progress through multi-step flows. |
| `CommandPalette` | ⌘K menu with accent-insensitive Turkish search. |
| `EmptyState` | What to show when there is nothing yet. |
| `MobileTabBar` | Bottom navigation for phones. |
| `Money`, `Code`, `formatMoney`, `formatDate`, … | `₺1.234,56`, `−₺1.234,56`, `05.12.2026 14:32`, mono codes. |

Built-in labels (close buttons, "Toplam", empty texts) default to Turkish; every one can be overridden with a prop. Icons are [Lucide](https://lucide.dev).

## Development

```bash
pnpm install
pnpm check            # raw-color lint, generated-file check, build, tests
pnpm typecheck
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
