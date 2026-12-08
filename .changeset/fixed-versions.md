---
'@agotasoft/tokens': patch
'@agotasoft/ui': patch
'@agotasoft/create': patch
---

`@agotasoft/create` no longer writes a version range that matches no published `@agotasoft/ui`. The three packages now share one version, so `create` always points at the matching `ui` and `tokens`.
