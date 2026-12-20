# @agotasoft/ui

## 0.20.0

### Minor Changes

- 7f8a2b3: Menu items take `href`: they render as real links through the new `renderLink` prop (router link), so middle-click and "open in new tab" work. `renderLink` gets the menu item's props (role, tabIndex, ref, onClick) besides the link props and must spread them all. Space follows a link item like Enter; a disabled link item stays a button.

### Patch Changes

- @agotasoft/tokens@0.20.0

## 0.19.1

### Patch Changes

- 9aa1348: Menu `variant="icon"`: a square trigger without a chevron for "…" overflow menus (PageHeader, table rows).
- @agotasoft/tokens@0.19.1

## 0.19.0

### Minor Changes

- 66b0f63: New Menu (WAI-ARIA menu button: actions or a choice such as a company switcher) and Avatar (initials or a picture, neutral colours). Sidebar frames the current item in the primary colour, and its rows, header, footer and section gaps now follow density (`--control-h`, `--cell-px`); default density keeps today's sizes (RFC-0016).

### Patch Changes

- @agotasoft/tokens@0.19.0

## 0.18.1

### Patch Changes

- 4e578ce: MobileTabBar badge uses the 12 px label size (was 10 px, outside the type scale). The Switch thumb has a border instead of a drop shadow (shadows are for overlays only, D12).
- @agotasoft/tokens@0.18.1

## 0.18.0

### Minor Changes

- e46f2b9: New `DocumentTotals` (invoice totals: lines and a grand total, money formatting, optional sticky) and `ActionBar` (a form's actions fixed to the bottom of the screen, phones only by default). RFC-0015.

### Patch Changes

- @agotasoft/tokens@0.18.0

## 0.17.0

### Minor Changes

- 8eebc51: DataTable `summary`: a bar under the rows with a label ("Ara toplam (9 cari)") and key figures (overdue, net balance) that stays at the bottom of the screen while the page scrolls, or under the rows with `maxHeight`. New types `TableSummary` and `SummaryItem`.

### Patch Changes

- @agotasoft/tokens@0.17.0

## 0.16.1

### Patch Changes

- 23ceea1: `toCsv` (DataTable CSV export) now guards text cells against spreadsheet formula injection like `toTsv` does: text starting with `=`, `+`, `-`, `@`, tab or CR is prefixed with `'`. Found by the new property-based tests (fast-check).
- @agotasoft/tokens@0.16.1

## 0.16.0

### Minor Changes

- 58a51c5: Shell additions for ERP (Brain #2995–#2997):
  - `CommandPalette`: controlled search with `query` / `onQueryChange` (called with `''` on open), `manualFilter` for server-filtered `commands`, and `loading` (shows the loading text, sets `aria-busy`).
  - `Sidebar`: `locked` items with `lockedReason` — shown with a lock icon, not a link, `aria-disabled`, reason read by screen readers (new message `locked`: `Kilitli` / `Locked`).
  - `MobileTabBar`: `href` is optional; an item with `onSelect` and no `href` renders as a button (action tabs like Daha fazla or Ara).

### Patch Changes

- @agotasoft/tokens@0.16.0

## 0.15.0

### Minor Changes

- 8e11742: New `PageHeader` (RFC-0014): one row at the top of a page with breadcrumb (`breadcrumbs`, `renderLink`), title (`h1`, or `level={2}`), scope text (`description`), `status` and right-aligned `actions`. New type `Crumb`, new message `breadcrumb` (`Sayfa yolu` / `Breadcrumb`).

### Patch Changes

- @agotasoft/tokens@0.15.0

## 0.14.0

### Minor Changes

- bbdf1e6: DataTable: rows pinned above and below, controlled sort, and small additions needed by ERP's ErpDataGrid (#2840, #2841).
  
  - **Pinned rows.** `pinnedTop` and `pinnedBottom` (`PinnedRow[]`) hold carried-forward, opening/closing balance and totals from the server. Values are keyed by column id and formatted like that column. `label` spans the leading columns that have no value. Pinned rows stay in view while scrolling, are not sorted, searched, selected or summed, and are counted in the row indexes when the table is windowed. `pinnedBottom` comes after the `total` row.
  - **Controlled sort.** `sort` (`SortState | null`) and `onSortChange` keep the sort outside the table, for example in the URL (`?sort=-docDate`). With `manualSort`, the rows keep the server's order and the header still shows the sort.
  - **Small additions:**
    - Props such as `data-testid`, `id` and `style` go to the outer element.
    - Columns take a `width`.
    - Money columns take a `currency`, used in cells, totals and the range sum.
    - `formatCell` takes an optional currency.

### Patch Changes

- @agotasoft/tokens@0.14.0

## 0.13.1

### Patch Changes

- beb6d58: DatePicker and DateRangePicker forward `ref` to the text input (DateRangePicker: the start date), so form libraries such as react-hook-form can move focus to an invalid date on submit.
  
  New `size="touch"` for field and kiosk screens: a 44 px field and a 44 px calendar button. On touch screens the default 28 px calendar button now also takes taps in a 44 px area (WCAG 2.5.5), without changing the layout.
- @agotasoft/tokens@0.13.1

## 0.13.0

### Minor Changes

- 443f289: DataTable windowing (RFC-0013 phase 3): with `maxHeight` and more than `virtualizeFrom` rows (default 200), only the visible rows are drawn, plus 8 above and below. Spacer rows keep the scrollbar honest.
  
  - Sorting, search, totals and the `cells` keys still cover every row.
  - The focused row or cell is always drawn.
  - `aria-rowcount` and `aria-rowindex` give the real size and position.
  
  10,000 rows first render in 40–120 ms in Chromium, WebKit and Firefox.
  
  New helper `windowSlots`. Rows by keyboard now focus the next row after it is drawn, so they work in windowed tables too.

### Patch Changes

- @agotasoft/tokens@0.13.0

## 0.12.0

### Minor Changes

- f17e2db: DataTable `cells` (RFC-0013 phase 2): spreadsheet keys for desk screens. The table becomes an ARIA grid with one focused cell:
  
  - Arrows, Home/End and PageUp/PageDown move; with Ctrl/⌘ they jump to the edge.
  - Shift extends a range, Ctrl/⌘+A selects all and Esc collapses the range.
  - Ctrl/⌘+C copies the range as TSV that Excel pastes as numbers (`-1234,5`), with a formula guard.
  - The range's cell count and sum show in a live status line under the table ("4 hücre · Toplam ₺425,95").
  - Enter or double click calls `onRowClick`, and Space selects the row.
  
  New exports: `toTsv`, `rangeTotal`, `nextCell`, `rangeOf`, `clampCell`. New messages: `cellCount`, `rangeSum`, `cellsCopied`, `copyFailed`.

### Patch Changes

- @agotasoft/tokens@0.12.0

## 0.11.0

### Minor Changes

- e3c337b: DataTable for desk screens, phase 1 (RFC-0013):
  
  - `search`: controlled text; shows rows where every word appears in a column's shown or raw text (`1.234,56` and `1234,56` both match). Case, accents and Turkish İ/ı are ignored. Totals and "select all" then cover the matching rows; no matches reads "Eşleşen kayıt yok" (new message `noMatches`). Columns can opt out with `searchable: false`. New helper `filterRows` for exporting what is shown.
  - `maxHeight`: the table scrolls inside its frame; the header and totals row stay visible, the bulk bar stays above.
  - `stickyFirstColumn`: the first column (and the checkbox column) stays while scrolling sideways.

### Patch Changes

- @agotasoft/tokens@0.11.0

## 0.10.2

### Patch Changes

- 1a87b22: The npm pages now have a README (install, usage, what's inside) and the packages carry a license file, keywords, author and the docs link (ui.agotasoft.com). `@agotasoft/ui/eslint` and `@agotasoft/ui/lint` ship TypeScript declarations.
- Updated dependencies [1a87b22]
  - @agotasoft/tokens@0.10.2

## 0.10.1

### Patch Changes

- 7f611f5: `styles.compat.css` (and `tokens.compat.css`) now work wherever they are imported. A shadcn template keeps its `@theme inline { --color-primary: var(--primary) … }` block after the imports, which used to win over the tokens; the compat entry now also sets the shadcn variables (`--primary`, `--border` …) to the token values, with a selector that beats the template's `:root` and steps aside in its `.dark` mode. A template `@theme` entry that sets a shared name to anything else (typically `--font-sans: var(--font-geist-sans)`) still wins, so the new `compat-theme` rule in `agotasoft-check` and the ESLint plugin reports it.
- Updated dependencies [7f611f5]
  - @agotasoft/tokens@0.10.1

## 0.10.0

### Minor Changes

- 200758b: Accessibility fixes found in the ERP adoption:
  - Toast: `tone: 'danger'` toasts are announced assertively. Announcements now go through two hidden live regions (polite, assertive); the visible list is no longer a live region.
  - ConfirmDialog: focus starts on Cancel (or the type-to-confirm field) even when `children` contain fields.
  - DatePicker / DateRangePicker: text that is not a date or is out of range still reverts, but a notice now says why (`role="status"`, linked with `aria-describedby`). New locale keys `dateInvalid`, `dateTooEarly`, `dateTooLate`.
- dbbb0fe: Combobox: typing clears the selection at once (`onValueChange(null)`), so leaving the field with an unchosen search no longer keeps the old record; Escape restores it. A failed `loadOptions` now shows "Arama yapılamadı" instead of "Sonuç yok" and calls the new `onLoadError`; `loadErrorText` overrides the message. New locale key `loadFailed`.
- 3812e8b: Exact decimal-string amounts: `formatMoney`, `formatNumber` and `Money` accept `"12345678901234567.89"` and format it without passing through a float. DataTable money and number columns accept decimal strings: totals are exact (returned as a decimal string when any value is a string), sorting is numeric and CSV keeps every digit. Amounts that round to zero never show a minus. New type `DecimalValue`.
- aba1620: Pagination: cursor mode for APIs that return `nextCursor` and no total. Leave out `total` and pass `hasNext`; it shows "Sayfa N" with previous/next and the optional page-size select.
- 2e520d2: New gradual-adoption entry for projects that still use Tailwind's default palette (for example a shadcn template): `@agotasoft/ui/styles.compat.css` (and `@agotasoft/tokens/tokens.compat.css`) adds every token without resetting the default colors. `fonts.css` and the README now say to import the fonts from JS when using `@tailwindcss/postcss`, which drops the font files from a CSS `@import`.

### Patch Changes

- 0b7f04b: `agotasoft-check` and the ESLint plugin no longer check comments, so issue numbers like `#2500` and examples like `<button>` in comments are not findings. Strings are still checked, and findings keep their line and column.
- Updated dependencies [2e520d2]
  - @agotasoft/tokens@0.10.0

## 0.9.1

### Patch Changes

- 9a290ee: CommandPalette: the result list is no longer a Tab stop in Chrome and Firefox when it scrolls; focus stays in the search field.
- @agotasoft/tokens@0.9.1

## 0.9.0

### Minor Changes

- 7a85e52: **Added**
  - `Combobox`: new component (alpha). Searchable picker with Turkish-aware matching, local `options` or server `loadOptions`. See RFC-0006.
  - `Messages`: new `loading` label. Code that builds a complete `Messages` object must add it.
  - `AGENTS.md`: use Select for short lists and Combobox for long ones.
- b3c1aa8: **Added**
  - `ConfirmDialog`: new component (alpha). Asks before destructive actions; async `onConfirm`, `error`, `requireText`. See RFC-0008.
  - `Messages`: new `cancel` and `typeToConfirm` labels. Code that builds a complete `Messages` object must add them.
  - Starter: the month-end recipe confirms with ConfirmDialog.
- 4686c5f: **Added**
  - `DatePicker`: new component (alpha). Typed `05.12.2026` dates with a keyboard-operable calendar; ISO date value. See RFC-0007.
  - `DateRangePicker`: new component (alpha). Start and end dates with presets (this/last month, quarter, year).
  - Date helpers: `parseDateInput`, `formatIsoDate`, `dateRangePreset`, `todayIso`, `addDays`, `addMonths`.
  - `Messages`: twelve new labels for dates. Code that builds a complete `Messages` object must add them.
- db68cbf: **Added**
  - `FileUpload`: new component (alpha). Drop zone plus a real button, type and size checks, per-file progress, errors and remove. See RFC-0012.
  - `formatBytes` helper.
  - `Messages`: six new file labels. Code that builds a complete `Messages` object must add them.
  
  **Changed**
  - Lint `prefer-components` flags raw `<input type="file">` (use FileUpload) and `role="alertdialog"`; dialog and `window.confirm` findings point to ConfirmDialog. Projects with raw file inputs get new findings.
- 7373115: **Added**
  - `Pagination`: new component (alpha). Record range, page numbers with gaps, previous/next and page size for server-side lists. See RFC-0009.
  - `Messages`: seven new pagination labels. Code that builds a complete `Messages` object must add them.
- 4d2ac14: **Added**
  - `Skeleton`: new component (alpha). Loading placeholders in the content's shape; `label` announces once. See RFC-0011.
  - `DataTable`: `loading` and `loadingRows` show placeholder rows with the header kept and `aria-busy`.
  - `AGENTS.md`: loading rule (Skeleton or `DataTable loading`, not page spinners).
- 9ba9379: **Added**
  - `Tooltip`: new component (alpha). Hint on hover and focus; hoverable, dismissible with Escape. See RFC-0010.
  - `AGENTS.md`: icon-only buttons may add a Tooltip with the same text as their `aria-label`.

### Patch Changes

- 7f28eed: **Fixed**
  - `Skeleton`: a `className` with a size now replaces the default one-line size instead of competing with it; `DataTable loading` placeholders get their intended widths.
- @agotasoft/tokens@0.9.0

## 0.8.0

### Minor Changes

- 783d920: **Added**
  - `DataTable`: rows with `onRowClick` or selection are keyboard operable (one Tab stop; Up/Down/Home/End, Enter opens, Space selects). See RFC-0005.
  - `DataTable`: row selection with `selectedIds`, `onSelectionChange`, `rowLabel` and a bulk bar for `bulkActions`.
  - `Messages`: new labels `selectRow`, `selectAll`, `selectedCount`, `clearSelection`. Code that builds a complete `Messages` object must add them.
  - Starter: the invoice list recipe selects rows and exports them with "Excel'e aktar".

### Patch Changes

- @agotasoft/tokens@0.8.0

## 0.7.0

### Minor Changes

- 95d2ba5: **Added**
  - `Tabs`: new component (alpha). In-page sections with the WAI-ARIA tabs pattern; automatic or manual activation. See RFC-0004.

### Patch Changes

- @agotasoft/tokens@0.7.0

## 0.6.0

### Minor Changes

- d292d09: **Added**
  - `ToastProvider` and `useToast`: new component (alpha). Short confirmations with optional undo; one polite live region per app. See RFC-0003.
  - `Messages`: new `notifications` label (`Bildirimler` / `Notifications`). Code that builds a complete `Messages` object must add it.
  - Starter: `App` wraps in `ToastProvider`; the "Yeni cari" recipe confirms with a toast.

### Patch Changes

- @agotasoft/tokens@0.6.0

## 0.5.0

### Minor Changes

- 5a88034: **Added**
  - `FormField`, `TextField`, `TextArea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`: form controls (alpha, RFC-0002). `FormField` links label, hint and error to its control; `useFieldProps` lets custom controls do the same.
  - `LocaleProvider`, `useLocale`, `tr`, `en`: one place for the locale and built-in labels (alpha, RFC-0001). Without a provider nothing changes.
  - Formatters take a `locale` option; `getCollator(locale)` joins `collator`. `DataTable`, `Money`, `KpiCard` and `CommandPalette` follow the provider's locale.
  - `agotasoft-check` and the ESLint plugin now also flag raw `<input>`, `<select>` and `<textarea>` (`prefer-components`; hidden and file inputs are allowed). The CLI exits 1 on any finding, so projects with raw form controls will see new findings.
  - `@agotasoft/create`: "Yeni cari" recipe, a form with validation on submit that focuses the first invalid field.
  
  **Fixed**
  - `formatMoney` shows the currency symbol (`₺`) in every locale instead of the ISO code (`TRY`) outside Turkish.

### Patch Changes

- Updated dependencies [5a88034]
  - @agotasoft/tokens@0.5.0

## 0.4.0

### Minor Changes

- 0e727b5: **Added**
  - `@agotasoft/ui`: component catalog for people and agents. `components.json` and `llms.txt` (props, types, guidelines, examples) ship in the package and are exported.
  - `@agotasoft/ui`: `AGENTS.md` with the rules for building screens; copy it into consuming projects.
  - `@agotasoft/ui`: `agotasoft-check` CLI and an ESLint flat-config plugin (`@agotasoft/ui/eslint`) that flag raw colors, hand-made versions of existing components and hand-formatted money or dates.
  - `@agotasoft/ui`, `@agotasoft/tokens`: `browserslist` field with the supported browsers (Chrome/Edge 111, Safari 16.4, Firefox 128).
  - `@agotasoft/create`: three recipe screens (list with filters and detail sheet, dashboard, multi-step flow with confirm), an app shell with Sidebar and MobileTabBar, `AGENTS.md` and `CLAUDE.md`, and a `lint` script.

### Patch Changes

- Updated dependencies [0e727b5]
  - @agotasoft/tokens@0.4.0

## 0.3.1

### Patch Changes

- a376435: `@agotasoft/create` no longer writes a version range that matches no published `@agotasoft/ui`. The three packages now share one version, so `create` always points at the matching `ui` and `tokens`.
- Updated dependencies [a376435]
  - @agotasoft/tokens@0.3.1

## 0.3.0

### Minor Changes

- 2d1a749: Core components: StatusChip, DataTable (with `toCsv`, `sortRows`, `columnTotal`), Sidebar, KpiCard, Banner, Sheet, Stepper, CommandPalette, EmptyState, MobileTabBar, Money and Code, plus Turkish formatters (`formatMoney`, `formatNumber`, `formatPercent`, `formatDate`, `formatDateTime`, `searchKey`, `collator`). Button now sizes Lucide icons inside it. Adds `lucide-react` as a dependency.

## 0.2.0

### Minor Changes

- d4accae: English codebase and docs. **Breaking:** the brand color tokens are renamed `kobalt` → `cobalt` (`--color-kobalt*` → `--color-cobalt*`, utilities `bg-kobalt` → `bg-cobalt`).
  
  `@agotasoft/ui` now depends on the Inter and Geist Mono font packages and ships `@agotasoft/ui/fonts.css`, so `pnpm add @agotasoft/ui` is the only install step. The starter template uses it and is now English.

### Patch Changes

- Updated dependencies [d4accae]
  - @agotasoft/tokens@0.2.0

## 0.1.0

### Minor Changes

- 8ca171c: Initial release: OKLCH tokens (light theme only), Button, `npx @agotasoft/create` project starter.

### Patch Changes

- Updated dependencies [8ca171c]
  - @agotasoft/tokens@0.1.0
