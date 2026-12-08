# RFC-0008: ConfirmDialog

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09 as part of "seriden yap")
- **Date:** 2026-12-09
- **Type:** New component

## Problem

Destructive confirms are hand-built in a `Sheet` or with `window.confirm` (ADR-0005, item 7). A side panel is too heavy for one question, and `window.confirm` cannot show amounts, cannot be styled or localized and blocks the page.

## Proposal

```tsx
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  title="FŞ-2026-0142 silinsin mi?"
  description="Silinen fatura geri getirilemez."
  confirmLabel="Faturayı sil"
  onConfirm={() => api.delete(id)}   // a promise keeps it open and disabled until it settles
  error={error}
  requireText="FŞ-2026-0142"          // optional: type to confirm
>
  <Summary />
</ConfirmDialog>
```

- Built on the native modal `<dialog>` with the same `useDialog` hook as `Sheet` (focus trap, Escape, inert page, focus return).
- `tone` `danger` (default, destructive button) or `default` (primary button).
- Async `onConfirm`: buttons disabled, confirm `aria-busy`, Escape and backdrop ignored; closes on resolve, stays open on reject so the caller can show `error`.
- `requireText`: confirm stays disabled until the text is typed (case-insensitive, locale-aware).
- New built-in labels: `cancel` (`Vazgeç`), `typeToConfirm` (`Onaylamak için {text} yazın`).
- Starter: the month-end recipe uses ConfirmDialog instead of a Sheet. Guidelines for Button, Sheet, DataTable and Toast point to it; `AGENTS.md` forbids `window.confirm`.

## Accessibility

- `role="alertdialog"` named by the title and described by the description.
- Focus starts on Vazgeç (or the type-to-confirm field), so a stray Enter never confirms.
- Errors are announced with `role="alert"`.

## Alternatives

- **Promise API (`await confirm({...})`):** convenient, but needs a provider and a global host like Toast, and makes testing and server-error display harder. Can be added on top later.
- **Keep using Sheet:** heavier for one question and focuses the close button first.

## Impact

- `ConfirmDialog.js` about 1.4 kB gzip (budget 1.5 kB); package total budget 33 → 34.5 kB. No new dependency.
- `Messages` gains `cancel` and `typeToConfirm`.
