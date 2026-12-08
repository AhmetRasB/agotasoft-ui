# RFC-0006: Combobox

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09: "Combobox ile devam et … seriden yap")
- **Date:** 2026-12-09
- **Type:** New component

## Problem

Customer, product and account pickers have hundreds to thousands of options (ADR-0005, item 5). The native `Select` cannot search, and products build their own dropdowns without keyboard or screen-reader support and with English-only matching ("cinar" does not find "Çınar").

## Proposal

```tsx
<FormField label="Hesap" required>
  <Combobox options={accounts} value={account} onValueChange={setAccount} name="account" />
</FormField>

<FormField label="Cari">
  <Combobox name="customerId" options={current ? [current] : []} loadOptions={(q, signal) => searchCustomers(q, signal)} />
</FormField>
```

| Prop | Notes |
|---|---|
| `options` | `{ value, label, description?, keywords?, disabled? }`. Searched with `searchKey` (Turkish- and accent-insensitive) over label, description and keywords; every typed word must match. |
| `loadOptions(query, signal)` | Server search, 250 ms after typing stops; earlier requests are aborted. A spinner shows while loading. |
| `value` / `defaultValue` / `onValueChange(value, option)` | Single value or `null`. |
| `name` | Adds a hidden input so plain forms and `FormData` get the value. |
| `limit` | Most options shown (50). |

- Input styling and FormField wiring are shared with `TextField` (`CONTROL`, `useFieldProps`): label, hint, error, required, disabled.
- The list opens below the input, absolutely positioned (no portal), so it inherits the Sheet's top layer; in containers with `overflow: hidden` it can be clipped (documented).
- New built-in label `loading` (`Yükleniyor…`); `noResults` is reused.

## Accessibility

- WAI-ARIA 1.2 combobox with a listbox popup: `aria-expanded`, `aria-controls`, `aria-activedescendant`; focus stays in the input.
- Down opens; Up/Down move; Enter selects; Escape closes and restores the selected label. Mouse selection keeps focus in the input.
- Clearing the text and leaving clears the value; typing without choosing and leaving keeps the previous value, so a half-typed search never silently changes data.

## Alternatives

- **`<input list>` + `<datalist>`:** native, but no Turkish matching, no descriptions, inconsistent across browsers and free text is accepted.
- **Downshift / React Aria:** solid, but a dependency of 6–15 kB for one component.
- **Multi-select now:** different value model and chips UI; separate RFC when a product needs it.

## Impact

- `Combobox.js` about 2.3 kB gzip (budget 2.4 kB); package total budget 25 → 27.5 kB. No new dependency.
- `Messages` gains `loading`.
- `AGENTS.md`: Select for short lists, Combobox for long ones.
