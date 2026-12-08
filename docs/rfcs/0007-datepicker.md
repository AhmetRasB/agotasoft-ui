# RFC-0007: DatePicker and DateRangePicker

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-09 as part of "seriden yap")
- **Date:** 2026-12-09
- **Type:** New components and date helpers

## Problem

Reports and filters need dates and periods (ADR-0005, item 6). Native `<input type="date">` shows the browser's format, not `05.12.2026`, varies by browser and cannot offer report presets. Products also convert ISO dates with `new Date()`, which shifts the day in some time zones.

## Proposal

```tsx
<FormField label="Vade tarihi" required>
  <DatePicker name="due" value={due} onValueChange={setDue} min={todayIso()} />
</FormField>

<DateRangePicker legend="Dönem" value={range} onValueChange={setRange}
  presets={['thisMonth', 'lastMonth', 'lastQuarter', 'lastYear']} />
```

- **Value:** an ISO calendar date string `YYYY-MM-DD` (or `null`). No time, no zone; compares as a string.
- **Typing first:** the field accepts the locale's order (tr: day.month.year) with any separator, compact digits (`05122026`, `051226`) and two-digit years (20xx). Text that is not a real day or is outside `min`/`max` is not accepted; leaving the field shows the last valid date again.
- **Calendar:** a button opens a non-modal dialog with a month grid; Monday first; days outside the range are disabled; today is underlined and `aria-current="date"`; the selected day is filled with `foreground` (cobalt stays for primary actions).
- **Range:** a fieldset with "Başlangıç" and "Bitiş" DatePickers that limit each other, and preset buttons (`aria-pressed`) for this/last month, quarter and year.
- **Helpers (exported):** `parseDateInput`, `formatIsoDate`, `dateRangePreset`, `todayIso`, `addDays`, `addMonths`; types `DateRange`, `DateRangePreset`.
- New built-in labels: `datePlaceholder`, `openCalendar`, `previousMonth`, `nextMonth`, `rangeFrom`, `rangeTo` and six preset names.

## Accessibility

- WAI-ARIA date picker dialog pattern: the grid is a table with `role="grid"`; arrows by day/week, Home/End to week ends, PageUp/PageDown by month (Shift: year), Enter selects and returns focus to the field, Escape closes and returns focus to the button (and does not close a surrounding Sheet).
- Each day button is named in full by `Intl` ("5 Aralık 2026 Cumartesi"); the month heading is a polite live region.
- Alt+Down in the field opens the calendar; typing never requires it.

## Alternatives

- **Native `type="date"`:** smallest, but the format follows the browser, and Safari's and Chrome's pickers differ; no presets.
- **react-day-picker + date-fns:** 10–20 kB for features we do not need yet (multiple months, localized week numbers).
- **`Date` objects as the value:** carry a time and zone; ISO strings match what APIs send and avoid the off-by-one-day bug.

## Impact

- `DatePicker.js` 2.8 kB, `dates.js` 1.5 kB, `DateRangePicker.js` under 1.2 kB gzip; package total budget 27.5 → 33 kB. No new dependency.
- `Messages` gains twelve keys.
- Not breaking.
