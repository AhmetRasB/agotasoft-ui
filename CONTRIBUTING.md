# Contributing

This guide is for people at AgotaSoft and for AI agents working on their behalf. Outside issues and pull requests are not accepted (see the README).

Governance, versioning and deprecation rules live in [ADR-0003](docs/adr/0003-governance-and-versioning.md). This page is the practical version.

## Before you start

| You want to… | Do this |
|---|---|
| Fix a bug or improve docs | Open a PR directly. |
| Add a prop or variant to an existing component | Open a PR directly; explain the use case in the description. |
| Add a component or hook, rename or remove anything, add or rename a token, add a runtime dependency | Write an RFC first: copy [`docs/rfcs/0000-template.md`](docs/rfcs/0000-template.md), open it as a PR, wait for approval. |
| Build something only one product needs (e.g. finance widgets) | Keep it in that product's repo, built from `@agotasoft/ui` parts. Propose it here once a second product needs it. |

## Setup

```bash
pnpm install
pnpm storybook        # http://localhost:6006
```

Node 22+, pnpm 11. Docker is needed only for visual baselines.

## Adding a component

Every component ships with all of the following in the same PR. The PR template has the checklist.

1. **Source** in `packages/ui/src/<Name>.tsx`, exported from `src/index.ts`. Props have JSDoc; colors come from tokens only.
2. **Guidelines** in `packages/ui/guidelines/<Name>.json`: `status` (`alpha` for new components), summary, when to use, when not to, do, don't, accessibility, related. These feed Storybook docs, `components.json` and `llms.txt`.
3. **Example** in `packages/ui/examples/<Name>.tsx`: the smallest correct usage. It is typechecked, and agents copy it.
4. **Story** in `apps/storybook/stories/<Name>.stories.jsx`. The docs page is generated; guidelines show up automatically.
5. **Tests**: unit tests where there is logic; an interaction test in `apps/storybook/e2e/interactions.spec.js` for anything keyboard-driven. Every story is checked by axe and visual regression automatically; run `pnpm e2e:update` to add its baselines.
6. **Size**: if the new file is over the default budget, raise its line in `size-budget.json` and say why in the PR.
7. **Changeset**: `pnpm changeset`, following [`.changeset/README.md`](.changeset/README.md).

## Commands

```bash
pnpm check            # raw-color lint, generated-file check, build, size budget, tests
pnpm typecheck        # packages, examples and the starter template
pnpm storybook:build && pnpm e2e   # axe + visual regression (Chromium), interactions (Chromium, Firefox, WebKit)
pnpm e2e:update       # regenerate visual baselines in the Playwright Docker image (amd64, as in CI; slower on Apple silicon)
pnpm size             # gzip size per file against size-budget.json
```

## For AI agents

- Read [`packages/ui/AGENTS.md`](packages/ui/AGENTS.md) first. It is the same rule set that consuming projects copy.
- `packages/ui/components.json` (after `pnpm build`) lists every component with props, types, guidelines and an example. Prefer it over reading source.
- Never edit generated files (`components.json`, `llms.txt`, `dist/`, token outputs); change the source and rebuild.
- Do not update visual baselines to make a failing test pass unless the visual change is intended and described in the PR. Visual tests allow no changed pixel, so any intended change to a component needs its baselines updated in the same PR.
- Do not publish to npm or bump versions by hand; releases go through Changesets and the release workflow.

## Review

`CODEOWNERS` requests the maintainer automatically. A PR merges when CI is green and the maintainer approves. Breaking changes and deprecations must say so in their changeset.

## Automated checks

These run without anyone asking. A red check blocks the merge.

| Tool | What it catches | When |
|---|---|---|
| `pnpm lint`: raw-color rule + [oxlint](https://oxc.rs) (React, jsx-a11y, import) | Raw colors, React and accessibility mistakes, suspicious code | Every PR |
| [knip](https://knip.dev) (`pnpm knip`) | Unused files, exports and dependencies | Every PR |
| `pnpm check`: build, size budget, publint, attw, unit/property tests | Broken build, bundle growth, packaging errors | Every PR |
| Storybook + axe + Playwright visual regression (chromium, firefox, webkit) | Accessibility violations, visual changes, broken interactions | Every PR |
| Design audit (`e2e/design.spec.js`, [docs/design-review.md](docs/design-review.md)) | Type scale, weights, typefaces, radii, gradients, shadows outside overlays | Every PR |
| CodeQL | Security bugs in JS/TS and workflows | Every PR, weekly |
| [zizmor](https://docs.zizmor.sh), [actionlint](https://github.com/rhysd/actionlint) | Workflow injection, leaked credentials, workflow mistakes | Every PR, weekly |
| [OSV-Scanner](https://google.github.io/osv-scanner/) | Known vulnerabilities in `pnpm-lock.yaml` | Every PR, weekly |
| Dependency review | Vulnerable or badly licensed new dependencies | Every PR |
| [Harden-Runner](https://github.com/step-security/harden-runner) | Unexpected network calls from CI jobs (audit log) | Every job it wraps |
| Dependabot | Outdated npm packages and actions (grouped, 3-day cooldown); security fixes right away | Weekly |
| OpenSSF Scorecard | Supply-chain posture of the repo | Weekly |

Findings from CodeQL, zizmor, OSV and Scorecard are listed under Security → Code scanning.

To silence a lint finding, add `// oxlint-disable-next-line <rule>` with a comment that explains why. Rules switched off for the whole repo are listed in `.oxlintrc.json`; they are false positives for WAI-ARIA composite widgets or style rules this codebase does not follow.
