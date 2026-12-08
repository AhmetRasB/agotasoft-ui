# ADR-0003: Governance, versioning and quality bars

- **Status:** Proposed
- **Date:** 2026-12-08

## Context

The system is used by AgotaSoft employees, AI coding agents and the founder working fast. Every component change reaches every product, so a change has to be predictable: what can change, how it is announced, how long the old way keeps working, and which quality bars a component must pass.

## Decisions

### Who decides

1. **Maintainer.** The repository owner (CODEOWNERS) approves every pull request. Agents and contributors propose changes; nothing merges without the maintainer.
2. **RFC first** for:
   - any new component or hook;
   - any breaking change;
   - any new token or token rename;
   - any new runtime dependency.

   An RFC is a Markdown file in `docs/rfcs/` (see the [template](../rfcs/0000-template.md)), merged as its own pull request before the implementation. Bug fixes, docs and internal refactors need no RFC.
3. **ADR** for decisions that bind the whole system (this file, ADR-0001). An accepted RFC that changes such a rule also updates the ADR.

### Maturity

Every exported component carries one status in its catalog entry (`packages/ui/guidelines/<Name>.json`):

| Status | Meaning | Can change |
|---|---|---|
| `alpha` | New; the shape is still being found. Fine for one screen, not for building on. | Anything, in any minor release. |
| `beta` | API reviewed; guidelines, example, story, a11y and visual tests complete. Not yet proven in two products. | Breaking changes only with a **Breaking** changeset entry and a migration note. |
| `stable` | Proven in two or more products with no open a11y issues. | Breaking changes only through the deprecation path below. |

A new component starts as `alpha`, unless its RFC shows it already ships in a product. Promotion is a one-line change in its catalog entry, reviewed like any other change. The components shipped in 0.3 start as `beta`; none is in a product yet.

### Versioning and deprecation

- Semver through Changesets. `tokens`, `ui` and `create` share one version (ADR-0002).
- **During 0.x:**
  - a breaking change is a `minor`;
  - everything else is a `patch`;
  - a new component is a `minor`.
- **From 1.0:** standard semver.
- **Deprecation path for `stable` APIs:**
  1. Mark the API `@deprecated` in JSDoc with the replacement.
  2. In development builds, log one `console.warn` per page load (`[agotasoft-ui] X is deprecated, use Y`).
  3. Add a **Deprecated** line in the changeset.
  4. Keep the deprecated API working for at least one further minor release, and in 1.x until the next major.
  5. Ship a codemod or a search-and-replace recipe with the removal.

  Codemods live in `codemods/<version>/` as dependency-free Node scripts.

### Release notes

Each changeset is written for the person upgrading, not the person who wrote the code. It has up to four labeled sections, in this order and only when they apply:
- **Breaking** (what breaks and the exact migration);
- **Deprecated**;
- **Added**;
- **Fixed**.

One line per item, present tense, with the component name first. The format is in `.changeset/README.md`.

### Quality bars, enforced in CI

| Bar | How |
|---|---|
| Colors from tokens only | `pnpm lint` (raw-color scan) and the consumer lint (ADR-0004) |
| Contrast WCAG 2.2 AA | `packages/tokens` contrast test |
| Zero critical/serious axe violations | Playwright + axe on every story |
| Visual regression | Playwright screenshots, 3 densities, Linux Docker baselines |
| Behaviour | interaction tests per interactive component |
| Catalog complete | every exported component has guidelines, props and a typechecked example (`packages/ui` test) |
| Bundle size | `scripts/size-budget.mjs`: gzip size per module and in total, against `size-budget.json`; raising a budget is a reviewed change in that file |
| Browser support | see the matrix below; interaction tests run in Chromium, Firefox and WebKit |

### Browser support matrix

The floor is set by Tailwind 4 and the platform features the components use (native `<dialog>`, `:has()`, OKLCH, container-free layouts):

| Browser | Minimum |
|---|---|
| Chrome / Edge | 111 |
| Safari (macOS, iOS) | 16.4 |
| Firefox | 128 |

The `browserslist` field in each package states the same thing. Older browsers are not supported, and no polyfills are shipped.

## Consequences

- An agent can tell from the catalog whether an API is safe to build on (`stable`), may move (`beta`) or is experimental (`alpha`).
- Upgrades are boring: breaking changes only arrive in minors with migration text, and stable APIs warn before they disappear.
- A component can't grow without someone noticing: the size budget fails first.
