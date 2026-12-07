# Turkish glyph test results (2026-12-07)

`pnpm glyphs` → http://127.0.0.1:4310. Chromium, 1100 px wide. Package versions: `@fontsource-variable/inter` 5.3.0, `geist-mono` 5.3.0, `jetbrains-mono` 5.3.0.

| Check | Result |
|---|---|
| Loading (`document.fonts.check`, sample `ğĞşŞİıçÇöÖüÜ₺−`) | Inter, Geist Mono, JetBrains Mono: all three ✓ |
| Source | 6 woff2 files (latin + latin-ext per family) served from 127.0.0.1 only; no Google Fonts request, CSP `font-src 'self'` |
| ğ ş İ ı at 400/500/600 | Dots, breves and cedillas render correctly; İ vs I and ı vs i are distinct |
| `text-transform` (lang="tr") | istanbul → İSTANBUL, ıslak → ISLAK, İZMİR → izmir, IĞDIR → ığdır: correct |
| fi ligature | Inter has no ligature that swallows the dot in "fiş" / "fıstık" |
| Amounts | Right-aligned with `tabular-nums`; the minus sign in `−₺1.234,56` (U+2212) renders correctly |
| Mono | `FŞ-2026-0142` and `ĞŞİı` correct in Geist Mono and JetBrains Mono; 0/O and 1/l/I are distinct |

Decision: D9 stands; Geist Mono is the primary code face, JetBrains Mono the fallback.

![Letters and case mapping](1-letters-and-case.jpg)
![Scale, amounts, mono, badges](2-scale-amounts-mono-badges.jpg)
