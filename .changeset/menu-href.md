---
'@agotasoft/ui': minor
---

Menu items take `href`: they render as real links through the new `renderLink` prop (router link), so middle-click and "open in new tab" work. `renderLink` gets the menu item's props (role, tabIndex, ref, onClick) besides the link props and must spread them all. Space follows a link item like Enter; a disabled link item stays a button.
