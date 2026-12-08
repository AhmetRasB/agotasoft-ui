---
"@agotasoft/ui": minor
"@agotasoft/create": minor
---

**Added**
- `ConfirmDialog`: new component (alpha). Asks before destructive actions; async `onConfirm`, `error`, `requireText`. See RFC-0008.
- `Messages`: new `cancel` and `typeToConfirm` labels. Code that builds a complete `Messages` object must add them.
- Starter: the month-end recipe confirms with ConfirmDialog.
