# RFC-0015: DocumentTotals and ActionBar

- **Status:** Implemented
- **Author:** Claude (agotasoft-ui session), for ERP Stitch form slice
- **Date:** 2026-12-19
- **Type:** New component

## Problem

The Stitch invoice form (`s-yeni-fatura`, `s-fatura-kayit`, `s3-alis-kayit`) has two pieces ERP writes by hand today:

- A right-aligned totals card under the lines (Ara toplam, KDV (%20), Tevkifat (5/10), Genel toplam) that stays at the bottom of the screen while the lines are edited.
- The form actions (Kaydet, GİB'e gönder) at the top right. On phones these scroll away with the header, so a bottom bar is needed.

The ERP form slice asked for both (ERP PR 552). It puts the actions in the PageHeader through a portal (`HeaderActions.tsx`) and does not draw the totals bar.

## Proposal

```tsx
<DocumentTotals
  sticky
  lines={[{ label: 'Ara toplam', value: '110000.00' }, { label: 'KDV (%20)', value: '22000.00' }, { label: 'Tevkifat (5/10)', value: '-11000.00' }]}
  total={{ label: 'Genel toplam', value: '121000.00' }}
/>
<ActionBar>
  <Button variant="secondary" onClick={cancel}>Vazgeç</Button>
  <Button type="submit" form="invoice-form">Kaydet</Button>
</ActionBar>
```

DocumentTotals:
- `lines`, `total` (`{ label, value }`).
- A number or decimal string is shown as money; negative values use U+2212 (ADR-0095), never parentheses. Any other node is shown as it is.
- `currency` (default TRY).
- `sticky` pins it with `sticky bottom-0`.
- `label` names the group (`Belge toplamları`).

ActionBar:
- `sticky bottom-0` bar with a top border; it clears the iPhone home indicator.
- Buttons share the width on narrow screens.
- `mobileOnly` defaults to true (hidden from `md` up), because on desktop the actions belong in PageHeader `actions`.
- `label` names the group (`Eylemler`).

New messages: `documentTotals` (`Belge toplamları` / `Document totals`) and `actions` (`Eylemler` / `Actions`).

The HTML `form` attribute lets header and bar buttons submit a form they are not inside, so a portal is only needed when the buttons must read form state.

## Accessibility

- Both components are `role="group"` with a name.
- The totals are a description list, so each amount is read with its label.
- Totals are not a live region, so editing a line does not trigger an announcement each time.
- The bar's buttons keep the normal Tab order.

## Alternatives

- **DataTable `summary` or a totals row:** these are for list figures. Document totals are a stack of labelled amounts, not column sums.
- **Leave it to each product:** every form would then look different, which is what Stitch is meant to prevent.
- **A desktop sticky footer:** Stitch keeps the actions in the header on desktop, so it is not added.

## Impact

About 1.3 KB gzip across components, locale and catalog files (budget 50200 → 51500). No new dependencies. ERP drops its hand-written totals and, where only submit is needed, the portal.

## Maturity

Both start as `alpha`. They move to beta once ERP's invoice, order and payment forms use them.
