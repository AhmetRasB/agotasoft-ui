# Changesets

Every PR that changes a package includes a changeset: `pnpm changeset`.
- During 0.x a breaking change and a new component are `minor`; everything else is `patch` (ADR-0003).
- After merge, the GitHub Actions `Release` workflow opens a release PR. Merging that PR publishes the packages to npm with provenance.

## Writing the note

Write for the person upgrading. Use only the sections that apply, in this order. One line per item, component name first, present tense:

```md
**Breaking**
- `Banner`: `variant` is renamed `tone`. Replace `variant=` with `tone=`; values are unchanged.

**Deprecated**
- `KpiCard`: `trend` is deprecated, use `delta` (a ratio). Removed in 0.6.

**Added**
- `Tabs`: new component (alpha). See the Tabs guidelines.

**Fixed**
- `DataTable`: empty values sort last in both directions.
```
