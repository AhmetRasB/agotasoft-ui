# ADR-0004: Access for people and AI agents

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Three audiences build screens with this system:

1. **New employees**, who need to learn which component to use and why, quickly.
2. **AI coding agents**, which need the same knowledge as data, and need to be stopped when they draw their own components or use raw colors.
3. **The founder working fast**, who needs a running starting point for common screens, not a blank page.

Before this ADR the knowledge lived in source code and in people's heads. Agents re-created badges and tables; nothing told them not to.

## Decisions

| # | Topic | Decision |
|---|---|---|
| A1 | Single source | Each component's guidance lives in `packages/ui/guidelines/<Name>.json` (status, summary, when to use, when not, do, don't, accessibility, related) and a typechecked example in `packages/ui/examples/`. Props and types are read from the built `.d.ts`. Everything below is generated from these; nothing is written twice. |
| A2 | Machine-readable catalog | `pnpm build` writes `components.json` (full: props, types, guidelines, example, import) and `llms.txt` (compact Markdown). Both ship in `@agotasoft/ui` and are exported (`@agotasoft/ui/components.json`, `@agotasoft/ui/llms.txt`). `--check` fails the build if a component has no guidelines or example. |
| A3 | Agent rules | `packages/ui/AGENTS.md` holds the rules in short bullets. It ships in the package (`@agotasoft/ui/AGENTS.md`), the starter copies it, and the starter's `CLAUDE.md` imports it. A test keeps the starter's copy identical. |
| A4 | Enforcement | `agotasoft-check <dir>` (bin in `@agotasoft/ui`) and the ESLint flat-config plugin `@agotasoft/ui/eslint` run the same three rules: `no-raw-colors` (error), `prefer-components` and `use-formatters` (warn). They are text-based, so they need no TypeScript parser and work with TS 7. `agotasoft-allow <rule>` on the line or the line before suppresses one finding. |
| A5 | Why inside `@agotasoft/ui` | A brand-new npm package cannot be first published through trusted publishing (OIDC). Shipping lint and catalog as subpath exports of `ui` keeps the release flow unchanged and keeps rules and components on the same version. |
| A6 | Human docs | Storybook docs pages render the guidelines above each component's stories (status chip, import line, when/when not, do/don't, accessibility, related). `docs/getting-started.md` is the five-minute first-screen guide. |
| A7 | Recipes | `@agotasoft/create` ships three recipe screens: list + filter + detail sheet, dashboard, multi-step flow with a destructive confirm. They are typechecked against the current `ui` source, pass `agotasoft-check`, and appear in Storybook under *Recipes/Screens*, where axe and visual regression cover them. |
| A8 | Language | The repository, its docs and the catalog are English: this is the official public documentation. UI copy inside components and recipes is Turkish. Turkish documentation for AgotaSoft developers lives in the ERP repository's UI docs and links here for the API (decided 2026-12-08). |

## Persona review

| Persona | Concern | Outcome |
|---|---|---|
| Design-system lead | Guidance drifts from code. | A1/A2: generated from one source; the build fails on a missing entry. |
| Accessibility specialist | Agents copy inaccessible patterns. | Every guideline has an accessibility section; recipes are under axe. Found: `DataTable` row clicks are mouse-only; the guideline now says to put a link or button in the row, and keyboard rows are on the roadmap (ADR-0005). |
| Frontend lead | Lint must not break with TS 7 or slow CI. | A4: no parser, runs in milliseconds; ESLint is an optional peer. |
| Product manager | Time to first screen. | A7 and the getting-started guide. |
| AI-agent user | One file to read, one command to verify. | A2/A3: `AGENTS.md` + `components.json`; `npx agotasoft-check src`. |

## Consequences

- Adding a component means adding a guideline file and an example, or the build fails.
- Storybook is not hosted yet. Until it is, people run `pnpm storybook` locally; hosting it (behind Cloudflare Access or public) is an open decision.
- The lint is heuristic. False positives are suppressed with `agotasoft-allow`; repeated false positives are bugs in the rule.
