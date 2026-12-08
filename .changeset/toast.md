---
"@agotasoft/ui": minor
"@agotasoft/create": minor
---

**Added**
- `ToastProvider` and `useToast`: new component (alpha). Short confirmations with optional undo; one polite live region per app. See RFC-0003.
- `Messages`: new `notifications` label (`Bildirimler` / `Notifications`). Code that builds a complete `Messages` object must add it.
- Starter: `App` wraps in `ToastProvider`; the "Yeni cari" recipe confirms with a toast.
