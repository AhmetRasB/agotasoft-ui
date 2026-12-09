# Security policy

## Supported versions

Only the latest minor release of `@agotasoft/tokens`, `@agotasoft/ui` and `@agotasoft/create` gets security fixes. The three packages are released together with the same version number.

## Reporting a vulnerability

Please do not open a public issue. Report it privately through GitHub: **Security → Report a vulnerability** on this repository ([direct link](https://github.com/AhmetRasB/agotasoft-ui/security/advisories/new)).

Include the affected package and version, what an attacker can do, and steps to reproduce. We acknowledge reports within 3 working days and aim to ship a fix within 14 days for high or critical issues. You will be credited in the advisory unless you ask otherwise.

## How releases are protected

- Packages are published only from GitHub Actions with npm trusted publishing (OIDC); no npm token exists, and every release carries a signed SLSA provenance attestation. Check it with `npm audit signatures`.
- Every change goes through a pull request with lint, tests, build, accessibility and visual-regression checks, dependency review and CodeQL.
- Dependencies are updated by Dependabot with a cooldown, and pnpm refuses versions younger than three days, provenance downgrades and git/tarball subdependencies.
- All GitHub Actions are pinned to commit SHAs.
