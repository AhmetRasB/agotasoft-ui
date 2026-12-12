---
'@agotasoft/ui': patch
---

DatePicker and DateRangePicker forward `ref` to the text input (DateRangePicker: the start date), so form libraries such as react-hook-form can move focus to an invalid date on submit.

New `size="touch"` for field and kiosk screens: a 44 px field and a 44 px calendar button. On touch screens the default 28 px calendar button now also takes taps in a 44 px area (WCAG 2.5.5), without changing the layout.
