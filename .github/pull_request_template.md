## What and why

<!-- One or two sentences. Link the RFC if this adds a component, a token, a dependency or a breaking change. -->

## Checklist

- [ ] `pnpm check` and `pnpm typecheck` pass
- [ ] Changeset added (`pnpm changeset`), written for the person upgrading (`.changeset/README.md`)
- [ ] New or changed component: guidelines (`packages/ui/guidelines/`), example (`packages/ui/examples/`), story, interaction test if interactive
- [ ] Visual baselines updated in Docker (`pnpm e2e:update`) if the look changed
- [ ] Size budget unchanged, or the raise is explained here
