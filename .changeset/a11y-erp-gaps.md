---
'@agotasoft/ui': minor
---

Accessibility fixes found in the ERP adoption:
- Toast: `tone: 'danger'` toasts are announced assertively. Announcements now go through two hidden live regions (polite, assertive); the visible list is no longer a live region.
- ConfirmDialog: focus starts on Cancel (or the type-to-confirm field) even when `children` contain fields.
- DatePicker / DateRangePicker: text that is not a date or is out of range still reverts, but a notice now says why (`role="status"`, linked with `aria-describedby`). New locale keys `dateInvalid`, `dateTooEarly`, `dateTooLate`.
