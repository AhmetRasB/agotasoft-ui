# RFC-0012: FileUpload

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09 as part of "seriden yap")
- **Date:** 2026-12-09
- **Type:** New component

## Problem

Document attachments and e-invoice XML imports use raw file inputs or drop zones without a keyboard path, with no per-file progress or error (ADR-0005, item 11).

## Proposal

```tsx
<FormField label="e-Fatura XML">
  <FileUpload accept=".xml,application/xml" multiple maxSize={10 * 1024 * 1024} hint="XML, en fazla 10 MB"
    items={items} onFilesAdd={startUploads} onRemove={remove} />
</FormField>
```

- **The page uploads, the component shows.** `onFilesAdd(files)` receives files that passed `accept` and `maxSize`; the page puts them in `items` (`{ id, name, size, status: 'uploading' | 'done' | 'error', progress?, error? }`) and updates them. No fetch, XHR or retry logic in the package.
- Drop zone (dashed `border-input`, `bg-accent` while dragging) with a real "Dosya seçin" control: a visually hidden native `<input type="file">` and a visible label styled as a button that shows the input's focus ring.
- Client checks: `accept` (extensions, MIME types, `type/*`) and `maxSize`; rejected files are listed with the reason in a `role="alert"` list.
- Item list: icon by status, name, size (`formatBytes`: `12,4 KB`), progress bar, error text, remove button.
- Exported helpers: `formatBytes`. Built-in labels: `dropFiles`, `chooseFiles`, `removeFile`, `uploaded`, `fileTooLarge`, `fileTypeNotAllowed`.
- Lint: `prefer-components` now flags raw `<input type="file">` (→ FileUpload) and `role="alertdialog"`; the dialog and `window.confirm` messages point to ConfirmDialog.

## Accessibility

- The native input is the control: keyboard, screen readers, phone pickers and FormField's label/hint/required all work.
- Drag and drop is an extra, never the only way.
- Progress bars are named by file; done items say "Yüklendi"; errors have a hidden "Hata:" prefix like form errors.

## Alternatives

- **Upload logic inside (endpoint prop):** every product authenticates and stores files differently; a controlled list keeps the component small and testable.
- **react-dropzone:** 8 kB for drag handling we do in ~20 lines.

## Impact

- `FileUpload.js` about 2.3 kB gzip (budget 2.4 kB); package total budget 38.5 → 40.5 kB.
- `Messages` gains six keys. Lint flags raw file inputs (new findings in projects that have them).
