# RFC-0003: Toast

- **Status:** Implemented
- **Author:** Claude for AgotaSoft (requested by the maintainer on 2026-12-08: "Toast ile devam et")
- **Date:** 2026-12-08
- **Type:** New component

## Problem

There is no lightweight confirmation after an action (ADR-0005, item 2). Products either show nothing after save or use a `Banner`, which stays on the page and pushes the content down. Destructive actions have no undo, although ADR-0001 D14 already promises a 10 s undo countdown.

## Proposal

```tsx
// once, at the app root (inside LocaleProvider if there is one)
<ToastProvider>{app}</ToastProvider>

// anywhere below
const toast = useToast();
toast.show('Fatura kaydedildi');
toast.show({ tone: 'success', title: '3 kayıt silindi', action: { label: 'Geri al', onClick: restore } });
toast.show({ id: 'autosave', title: 'Taslak kaydedildi' }); // replaces the previous one
toast.dismiss(id); // or toast.dismiss() for all
```

| Option | Default | Notes |
|---|---|---|
| `title`, `description` | — | Past tense, a few words. |
| `tone` | `info` | `info`, `success`, `warning`, `danger`. No `ai`: AI output is shown where it applies. |
| `action` | — | One `{ label, onClick }`; runs, then closes the toast. |
| `duration` | 5000, or 10000 with an action | `Infinity` keeps it until closed. |
| `id` | generated | Same id replaces the toast and restarts its timer. |

Provider props: `max` (3; older toasts close first) and `regionClassName` (e.g. lift it above `MobileTabBar`).

- Bottom right, card surface with a tone icon (same icons as `Banner`), popover shadow. No enter/exit animation (D14: no decorative motion).
- With an action, a 2 px cobalt bar counts down. The bar's Web Animation is the timer, so pausing is one call; without Web Animations (jsdom) a plain timeout is used.
- New built-in label `notifications` (`Bildirimler` / `Notifications`) names the region.

## Accessibility

- One `aria-live="polite"` list rendered from the start, so additions are announced. Danger toasts are polite too: errors that need action belong in the form or a `Banner`.
- Hover or focus anywhere in the region pauses every timer (WCAG 2.2.1); a hidden tab pauses too.
- Escape closes the focused toast; close button named by `close` (`Kapat`).
- The countdown bar is `aria-hidden` and invisible with `prefers-reduced-motion`; time still runs, and the pause rules give enough time.
- Guidelines forbid putting the only path to something in a toast.

## Alternatives

- **Imperative global (`toast()` import, no provider):** works outside React but needs a module-level store and breaks with several React roots and SSR. A provider fits `LocaleProvider` and tests.
- **Sonner / react-hot-toast:** a dependency of 3–5 kB for features we do not want (promise toasts, swipe, stacking animation).
- **`role="alert"` for danger:** a nested live region inside the polite list is announced twice by some screen readers.

## Impact

- `Toast.js` about 2.2 kB gzip; package total budget 20.5 → 22.8 kB. No new dependency.
- `Messages` gains `notifications`. Code that builds a complete `Messages` object for a third language must add it (alpha API; `LocaleProvider messages` takes a partial and is unaffected).
- Starter: `App` wraps in `ToastProvider`; the "Yeni cari" recipe confirms with a toast instead of a `Banner`.
