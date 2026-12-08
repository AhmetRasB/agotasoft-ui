# ADR-0002: Open source, npm releases and CI

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

The packages must install in every environment AgotaSoft builds in (web hosting, servers, mobile builds). A private registry would require a read token in each of them.

## Decision

1. **Open source:** GitHub `AhmetRasB/agotasoft-ui` is public under the MIT license.
2. **Closed to contributions:** outside issues and pull requests are not accepted and no support is promised. Maintenance only follows internal needs.
3. **npm:** `@agotasoft/tokens`, `@agotasoft/ui` and `@agotasoft/create` are published publicly. Product-specific components live in private repositories and are not part of this one.
4. **Versioning:** Changesets, semver. During 0.x a breaking change is a `minor`. `tokens`, `ui` and `create` share one version (a Changesets fixed group): `create` writes `^<its own version>` for the `@agotasoft/*` packages, so every release must publish all three at the same version.
5. **Release path:** the GitHub Actions `Release` workflow (`release.yml`) with npm trusted publishing (OIDC). There is no `NPM_TOKEN` secret; packages are published with provenance.
6. **CI:** the GitHub Actions `CI` workflow: raw-color lint, contrast, build, typecheck, tests, Storybook build, axe (zero critical and serious violations) and visual regression. Visual baselines are generated in Playwright's Linux Docker image, and CI uses the same image.

## Consequences

- Apps install the packages without a token: `pnpm add @agotasoft/ui`.
- No secrets, internal hostnames or customer data enter this repository; everything is written assuming it is public.
- Each package has a trusted publisher on npm (GitHub `AhmetRasB/agotasoft-ui`, workflow `release.yml`).
