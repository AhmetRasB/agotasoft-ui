---
"@agotasoft/ui": minor
"@agotasoft/create": minor
---

**Added**
- `FileUpload`: new component (alpha). Drop zone plus a real button, type and size checks, per-file progress, errors and remove. See RFC-0012.
- `formatBytes` helper.
- `Messages`: six new file labels. Code that builds a complete `Messages` object must add them.

**Changed**
- Lint `prefer-components` flags raw `<input type="file">` (use FileUpload) and `role="alertdialog"`; dialog and `window.confirm` findings point to ConfirmDialog. Projects with raw file inputs get new findings.
