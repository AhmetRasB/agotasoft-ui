# ADR-0005: Component roadmap

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

0.3 covers navigation, tables, status, money and panels. Every product screen that takes input still falls back to raw `<input>` and `<select>`, so agents and people draw their own. The form recipe in the starter could not be written for that reason. This ADR orders what to build next. Each item still needs an RFC (ADR-0003) before code.

Product-specific components (finance, e-invoice) stay in product repositories.

## Order

| # | Component | Why now | Notes |
|---|---|---|---|
| 1 | ✅ **Form fields** (0.5, [RFC-0002](../rfcs/0002-form-fields.md)): `TextField`, `TextArea`, `Select` (native), `Checkbox`, `RadioGroup`, `Switch`, `FormField` (label, hint, error) | Every product needs them; biggest source of one-off UI today. | Native elements first; error text linked with `aria-describedby`; money and date inputs follow tr-TR formats. Unlocks a *form + confirm* recipe. |
| 2 | ✅ **Toast** (0.6, [RFC-0003](../rfcs/0003-toast.md)): `ToastProvider`, `useToast` | Feedback after save; undo for destructive actions (ADR-0001 D14: 10 s countdown). | `role="status"`, pausable, one region per app. |
| 3 | ✅ **Tabs** (0.7, [RFC-0004](../rfcs/0004-tabs.md)) | Detail pages and settings. | WAI-ARIA tabs pattern, arrow keys. |
| 4 | ✅ **DataTable rows by keyboard, selection** (0.8, [RFC-0005](../rfcs/0005-datatable-keyboard-selection.md)) | Rows are mouse-only today (a11y gap). | Focusable rows, Enter opens, checkbox selection with a bulk-action bar. |
| 5 | ✅ **Combobox** (0.9, [RFC-0006](../rfcs/0006-combobox.md)) | Customer, product and account pickers with Turkish search. | Reuses the collator/searchKey from `CommandPalette`; async loading. |
| 6 | ✅ **DatePicker / date range** (0.9, [RFC-0007](../rfcs/0007-datepicker.md)): `DatePicker`, `DateRangePicker` | Reports and filters. | `05.12.2026` input with typing; range presets (this month, last month, quarter). |
| 7 | ✅ **ConfirmDialog** (0.9, [RFC-0008](../rfcs/0008-confirm-dialog.md)) | Destructive confirms are hand-built in a Sheet today. | Built on the native `<dialog>` like `Sheet`. |
| 8 | ✅ **Pagination** (0.9, [RFC-0009](../rfcs/0009-pagination.md)) | Server-side lists. | Page size, total count, Turkish labels. |
| 9 | ✅ **Tooltip** (0.9, [RFC-0010](../rfcs/0010-tooltip.md)) | Icon-only buttons and truncated cells. | Never the only place for essential information. |
| 10 | ✅ **Skeleton** (0.9, [RFC-0011](../rfcs/0011-skeleton.md)), plus `DataTable loading` | Loading states without layout jump. | Respects `prefers-reduced-motion`. |
| 11 | ✅ **FileUpload** (0.9, [RFC-0012](../rfcs/0012-file-upload.md)) | Document attachments, e-invoice XML import. | Drag and drop plus a real button; progress and error per file. |

Each lands as `alpha`, moves to `beta` once docs, tests and an example are complete, and to `stable` after use in two products (ADR-0003).

## Persona review

- **Product manager:** forms first, because nothing else unblocks as many screens.
- **Accessibility specialist:** item 4 moved above Combobox because it fixes a shipped gap.
- **Frontend lead:** native elements (select, dialog) before custom widgets keep size and risk low; Combobox and DatePicker are the two costly ones and get their own RFCs.
- **AI-agent user:** every new component updates `AGENTS.md` (`prefer-components` gets a new raw-element pattern, e.g. raw `<input>` once fields exist).
