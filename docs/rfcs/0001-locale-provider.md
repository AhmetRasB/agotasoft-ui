# RFC-0001: LocaleProvider and locale-aware formatters

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (approved by the maintainer on 2026-12-08)
- **Date:** 2026-12-08
- **Type:** New component

## Problem

Every built-in label (`Kapat`, `Toplam`, `Kayıt yok`, `Sonuç yok`, …) is a Turkish prop default, and every formatter is fixed to `tr-TR`. AgotaSoft PA already ships Turkish and English through i18next; to show an English screen it would have to pass a label prop to every `Sheet`, `Banner`, `DataTable` and `CommandPalette`, and it could not change how `Money` or `DataTable` format numbers at all.

## Proposal

```tsx
import { LocaleProvider, en } from '@agotasoft/ui';

<LocaleProvider locale="en-US">          {/* built-in English labels */}
  <App />
</LocaleProvider>

<LocaleProvider locale="tr-TR" messages={{ close: t('Kapat') }}>   {/* i18next or any source */}
  <App />
</LocaleProvider>
```

- `locale` (BCP 47, default `tr-TR`) drives `Money`, `KpiCard`, `DataTable` (cells, totals, sorting) and the form components.
- `messages` overrides any built-in label. Built-in sets: `tr` (default) and `en`; a locale whose language is not `tr` starts from `en`.
- A label prop on a component still wins over the provider.
- Without a provider nothing changes: Turkish labels, `tr-TR` formats.
- Formatters take an optional `locale` (`formatMoney(v, { locale: 'en-US' })`); `getCollator(locale)` joins the existing `collator`. The currency stays `TRY` unless passed: currency is data, not locale.
- `useLocale()` returns `{ locale, messages }` for product components that want the same labels.

## Accessibility

Sets no `lang` itself; the app keeps `<html lang>` in sync with `locale`, because screen readers choose pronunciation from it. Documented in the guideline.

## Alternatives

- **Depend on i18next:** forces a runtime dependency and a setup on every product; most AgotaSoft products are Turkish only.
- **Label props only (today):** works for one screen, not for an app.

## Impact

- About 0.9 kB gzip (`locale.js` 0.75 kB plus the lookups in components). No new dependency.
- Not breaking: defaults are unchanged.

## Maturity

`alpha`. Promote to `beta` once one product (AgotaSoft PA) runs English through it.
