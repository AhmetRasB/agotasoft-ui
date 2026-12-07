# Changesets

Every PR that changes a package includes a changeset: `pnpm changeset`. During 0.x a breaking change is `minor`, everything else `patch`.
After merge, the GitHub Actions `Release` workflow opens a release PR; merging that PR publishes the packages to npm with provenance.
