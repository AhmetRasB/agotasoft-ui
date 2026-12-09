# Using @agotasoft/ui (for AI agents and new developers)

Copy this file into a project that uses `@agotasoft/ui` (or reference it from your own AGENTS.md / CLAUDE.md). `npx @agotasoft/create` does this for you. The full API with props, guidance and examples is in `node_modules/@agotasoft/ui/llms.txt` (prose) and `node_modules/@agotasoft/ui/components.json` (JSON). Read the entry for a component before using it.

## Rules

- Use a component from `@agotasoft/ui` whenever one exists. Do not write your own button, badge, table, side panel, command menu, navigation or form control.
- Forms: wrap every TextField, TextArea, Select and Combobox in `FormField` (label, hint, error, required). Checkbox, Switch and RadioGroup carry their own labels. Use Select for short fixed lists, Combobox for long or searchable ones (customers, products, accounts). Use Switch only for settings that apply immediately. Files with `FileUpload` (drop zone plus a real button), never a raw `<input type="file">`. On submit, focus the first invalid field.
- Loading: show `Skeleton` in the content's shape (or `DataTable loading`), not a spinner over the whole page; mark one per region with `label`.
- Ask before destructive or hard-to-undo actions with `ConfirmDialog` (the title is a question, the button names the action: "Dönemi kapat"); never `window.confirm`.
- Feedback: confirm finished actions with a toast (`useToast().show`, one `ToastProvider` at the root); undo goes in its `action`. Errors and lasting state go in a `Banner` or next to the field, never only in a toast.
- If nothing fits, compose existing components first. If you still need a new one, write it in the product and note it for an RFC in agotasoft-ui; do not copy the package's internals.
- Colors come only from tokens: classes like `bg-primary`, `text-muted-foreground`, `border-border`, `bg-success-bg`. No hex, `rgb()`, `hsl()`, `oklch()` values, arbitrary colors (`bg-[#…]`) or default Tailwind palette classes (`bg-blue-500`).
- Cobalt (`primary`) is only for the one primary action of a region, links and AI highlights.
- Money with `Money` or `formatMoney`: `₺1.234,56`, negatives `−₺1.234,56` with U+2212, never parentheses. No `toFixed` or `toLocaleString` for user-facing numbers.
- Dates with `formatDate` / `formatDateTime`: `05.12.2026`, `05.12.2026 14:32`. Date inputs are `DatePicker` / `DateRangePicker` with ISO values (`2026-12-05`); show those with `formatIsoDate`, never `new Date(iso)`.
- Sort and search Turkish text with `collator` and `searchKey`, not `localeCompare` or `toLowerCase`.
- Status is dot + text (`StatusChip`); never color alone.
- UI copy is Turkish; actions are imperative verbs ("Onayla", "Kaydet"). Built-in labels default to Turkish and can be overridden by props.
- Multi-language products wrap the app in `LocaleProvider` (`locale`, translated `messages`) and keep `<html lang>` in sync; formatters take a `locale` option. Do not translate by passing a label prop to every component.
- Icons are Lucide (`lucide-react`), 16 or 20 px, stroke 1.5.
- Every table has a caption; every icon-only button has an `aria-label` (wrap it in `Tooltip` with the same text for sighted users); tables with `onRowClick` also have a link or button in the row.
- Prefer components with status `stable` or `beta`; `alpha` components may change in any minor release.
- Run `npx agotasoft-check src` (ships with this package) before finishing; it flags raw colors, hand-made buttons/tables/dialogs/form controls, hand-formatted numbers and, with `styles.compat.css`, template `@theme` entries that override a token.
