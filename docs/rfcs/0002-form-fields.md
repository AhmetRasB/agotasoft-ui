# RFC-0002: Form fields

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (approved by the maintainer on 2026-12-08)
- **Date:** 2026-12-08
- **Type:** New component

## Problem

There are no input components (ADR-0005, item 1). Every product draws its own `<input>`, label and error text; labels are often not linked to inputs and errors are not announced. The starter could not include a form recipe.

## Proposal

```tsx
<FormField label="Unvan" hint="Faturada görünen ad" error={errors.title} required>
  <TextField name="title" autoComplete="organization" />
</FormField>

<FormField label="Vergi dairesi">
  <Select name="office" options={offices} />
</FormField>

<RadioGroup legend="Fatura tipi" name="type" value={type} onValueChange={setType}
  options={[{ value: 'satis', label: 'Satış' }, { value: 'iade', label: 'İade' }]} />

<Checkbox label="e-Fatura mükellefi" checked={efatura} onChange={(e) => setEfatura(e.target.checked)} />
<Switch label="Otomatik gönder" checked={auto} onCheckedChange={setAuto} />
```

| Component | Element | Notes |
|---|---|---|
| `FormField` | `<div>` + `<label>` | Gives its control an id, `aria-describedby` (hint, error), `aria-invalid` and `required` through context. Shows a required asterisk (`aria-hidden`; the control's `required` is what assistive tech reads). |
| `TextField` | `<input>` | `leading` / `trailing` slots for an icon or unit (`₺`, `kg`). All input attributes pass through. |
| `TextArea` | `<textarea>` | Same styling; `rows` default 3. |
| `Select` | native `<select>` | `options` or `<option>` children; `placeholder` adds an empty first option (default `Seçin`). |
| `Checkbox` | `<input type="checkbox">` | Inline label and optional hint. |
| `RadioGroup` | `<fieldset>` + `<legend>` | Own hint and error; vertical or horizontal. |
| `Switch` | `<input type="checkbox" role="switch">` | For settings that apply immediately; inside forms that submit, use `Checkbox`. |

- Controls are `forwardRef` and uncontrolled-friendly, so they work with plain forms, React 19 actions and form libraries.
- Height follows density (`--control-h`); invalid state is a `danger` border plus error text with an icon, never color alone.
- Built-in labels from `LocaleProvider` (RFC-0001): `selectPlaceholder` (`Seçin`), `error` (`Hata`, visually hidden prefix of error text).

## Accessibility

- Native elements only: keyboard, autofill and mobile keyboards behave as the platform expects.
- Error text is linked with `aria-describedby` and prefixed with a hidden "Hata:". Errors are not live regions; on submit the form focuses the first invalid field (shown in the recipe).
- `RadioGroup` uses `fieldset`/`legend`; arrow keys move between options natively.
- Visible focus ring on every control, 2 px cobalt (D15).

## Alternatives

- **Headless library (React Aria, Radix):** new runtime dependency and size for behaviour the native elements already give.
- **Custom Select now:** a searchable picker is `Combobox` (ADR-0005, item 5), with its own RFC.

## Impact

- About 4.9 kB gzip for all seven, summed per file (FormField 1.4, Checkbox + Switch 1.1, RadioGroup 1.1, TextField + TextArea 0.7, Select 0.7). The package total budget goes from 16 kB to 20.5 kB. No new dependency.
- Not breaking.
- Money and date inputs stay plain `TextField` with `inputMode` until `DatePicker` and a money field are designed.

## Maturity

`alpha`. Promote to `beta` after the ERP or another product builds one real form with them.
