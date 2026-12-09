---
"@agotasoft/tokens": patch
"@agotasoft/ui": patch
---

`styles.compat.css` (and `tokens.compat.css`) now work wherever they are imported. A shadcn template keeps its `@theme inline { --color-primary: var(--primary) … }` block after the imports, which used to win over the tokens; the compat entry now also sets the shadcn variables (`--primary`, `--border` …) to the token values, with a selector that beats the template's `:root` and steps aside in its `.dark` mode. A template `@theme` entry that sets a shared name to anything else (typically `--font-sans: var(--font-geist-sans)`) still wins, so the new `compat-theme` rule in `agotasoft-check` and the ESLint plugin reports it.
