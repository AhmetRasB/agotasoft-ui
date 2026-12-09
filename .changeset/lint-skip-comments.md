---
'@agotasoft/ui': patch
---

`agotasoft-check` and the ESLint plugin no longer check comments, so issue numbers like `#2500` and examples like `<button>` in comments are not findings. Strings are still checked, and findings keep their line and column.
