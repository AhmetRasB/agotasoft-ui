# ADR-0001: Core design system decisions

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

AgotaSoft builds several business applications that each drew their own components and colors; the same concept (a status badge, a confidence indicator) existed in several shapes. From now on the source of truth for the UI is code: the `@agotasoft/tokens` and `@agotasoft/ui` packages in this repository.

## Decisions

| # | Topic | Decision |
|---|---|---|
| D1 | Primary color | Cobalt #3271E5, in OKLCH `oklch(0.573 0.188 261.3)`; hover `0.52 0.18 261.3`, pressed `0.47 0.165 261.3`. Cobalt is used in exactly three places: the primary action, links, AI highlights. |
| D2 | Theme | Light theme only. The packages contain no `prefers-color-scheme` or `.dark` rules (guarded by a test). |
| D3 | Neutrals | Hue 260, a slightly blue gray; 11 steps (50–950). Page background `0.995 0.002 260`, border `neutral-200` (`0.915`). |
| D4 | Status colors | Success green; pending, warning and partial amber; error, rejected and overdue red; draft, inactive and paused neutral gray; info and AI light cobalt. Each status has a foreground (`-fg`) and background (`-bg`) token with contrast ≥ 4.5:1. Badges are dot + text. |
| D5 | Confidence scale | One scale: high / medium / low. Percentages only in detail panels. High is a muted green, medium amber, low red. |
| D6 | Source label | AI / rule / human; one component with an icon. |
| D7 | Money and numbers | `₺1.234,56` (tr-TR). Negative `−₺1.234,56` (U+2212 minus, no parentheses). Right-aligned with `tabular-nums` in tables. Always show cents, except on KPI cards. |
| D8 | Dates | `05.12.2026`, with time `05.12.2026 14:32`. Relative time ("2 min ago") only in activity feeds. |
| D9 | Typefaces | Inter Variable; codes (document numbers, tax IDs, account codes) in Geist Mono, falling back to JetBrains Mono. Self-hosted through @fontsource, no Google Fonts. Turkish glyph test in `apps/glyph-test`. |
| D10 | Type scale | 12 label, 13 body (dense tables), 14 form, 15 section, 20 page title, 28 KPI. Weights 400, 500, 600. |
| D11 | Spacing and density | 4 px grid. Three densities: compact (row 32), default (40), comfortable (48), set with `html[data-density]`. Data-heavy screens use compact, mobile and dashboards comfortable. |
| D12 | Radius and shadow | Control 6 px, card 8 px, badge 4 px. Shadows only on overlays (popover, dialog); cards have a border, no shadow. |
| D13 | Icons | Lucide, 16 and 20 px, 1.5 stroke. Custom icons only for logos. |
| D14 | Motion | 150 ms (hover, press), 200 ms (panels, popovers), ease-out. No decorative animation. `prefers-reduced-motion` is respected. Undo toasts count down 10 s. |
| D15 | Accessibility | WCAG 2.2 AA. Cobalt focus ring, 2 px. Fully keyboard operable. Zero critical or serious axe violations. |
| D16 | Copy | Turkish UI copy uses the imperative for actions ("Onayla", "Kaydet"); regulatory terms come from a glossary. |

## Implementation

- **Single source:** `packages/tokens/tokens.json` (DTCG-like `$value`, aliases as `{color.cobalt}`). `pnpm build` generates two files:
  - `tokens.css`: Tailwind 4 `@theme static`. The default Tailwind color and shadow palettes are reset with `--color-*: initial`, so only token colors become utilities (`bg-primary`, `text-success-fg`).
  - `tokens.vars.css`: the same variables in a plain `:root`, for projects without Tailwind.
- **shadcn compatibility:** the names `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring` are kept. `accent` is neutral gray, not cobalt (D1).
- **Quality gates:**
  - `packages/tokens/test/contrast.test.mjs`: 45 pairs. Text ≥ 4.5:1, form borders and focus ring ≥ 3:1. Also checks that every color is inside the sRGB gamut, that the cobalt token matches #3271E5 and that the neutral scale is monotonic. The conversion (OKLCH → OKLab → linear sRGB → relative luminance) is dependency-free.
  - `scripts/no-raw-colors.mjs`: bans hex, `rgb()/hsl()` and arbitrary Tailwind colors everywhere, and raw `oklch()` outside `packages/tokens`.
  - `build --check`: fails if the generated CSS is out of date with `tokens.json`.

## Notes

- The brand cobalt was chosen at its exact value: a lighter candidate (`oklch(0.58 0.17 260)`) gave 4.37:1 against white text and failed AA; #3271E5 gives 4.54:1.
- As link text on a light background full cobalt gives 4.47:1, so `link` uses `cobalt-hover` (5.60:1).
- The default density is `default` (40 px rows); apps that want compact set `data-density="compact"` on `<html>`.
- Chart and sidebar tokens are added together with their components.

## Consequences

- A color change is made in one file (`tokens.json`) and cannot merge unless the contrast test passes.
- Apps cannot define their own colors (enforced by the lint); a missing color is proposed as a token first.
- Breaking changes (removing or renaming a token) need a new ADR and a changeset.
