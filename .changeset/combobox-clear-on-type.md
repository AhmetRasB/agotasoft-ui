---
'@agotasoft/ui': minor
---

Combobox: typing clears the selection at once (`onValueChange(null)`), so leaving the field with an unchosen search no longer keeps the old record; Escape restores it. A failed `loadOptions` now shows "Arama yapılamadı" instead of "Sonuç yok" and calls the new `onLoadError`; `loadErrorText` overrides the message. New locale key `loadFailed`.
