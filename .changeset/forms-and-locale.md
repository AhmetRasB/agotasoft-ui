---
"@agotasoft/ui": minor
"@agotasoft/create": minor
"@agotasoft/tokens": minor
---

**Added**
- `FormField`, `TextField`, `TextArea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`: form controls (alpha, RFC-0002). `FormField` links label, hint and error to its control; `useFieldProps` lets custom controls do the same.
- `LocaleProvider`, `useLocale`, `tr`, `en`: one place for the locale and built-in labels (alpha, RFC-0001). Without a provider nothing changes.
- Formatters take a `locale` option; `getCollator(locale)` joins `collator`. `DataTable`, `Money`, `KpiCard` and `CommandPalette` follow the provider's locale.
- `agotasoft-check` and the ESLint plugin now also flag raw `<input>`, `<select>` and `<textarea>` (`prefer-components`; hidden and file inputs are allowed). The CLI exits 1 on any finding, so projects with raw form controls will see new findings.
- `@agotasoft/create`: "Yeni cari" recipe, a form with validation on submit that focuses the first invalid field.

**Fixed**
- `formatMoney` shows the currency symbol (`₺`) in every locale instead of the ISO code (`TRY`) outside Turkish.
