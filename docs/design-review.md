# Design review: is the screen ours, or a template?

A screen can pass every test and still look like a generic admin template, a slide deck or AI output. This page is the yardstick for reviewing AgotaSoft screens: for people, for the automated audit, and for the AI design reviewer that looks at product screens on a schedule.

The reference is the Stitch designs (ERP) and ADR-0001 (D1–D16). Where they disagree, the ADR wins and the Stitch screen gets a note.

## 1. Measured (automatic)

`apps/storybook/e2e/design-audit.mjs` runs in the browser and reports each element that breaks a rule. CI runs it on every Storybook story (`design.spec.js`). Product repos can run the same function on their own screens.

| Rule | Allowed | Source |
|---|---|---|
| Font size (text) | 12, 13, 14, 15, 20, 28 px | D10 |
| Font weight | 400, 500, 600 | D10 |
| Typeface | Inter; Geist Mono / JetBrains Mono for codes | D9 |
| Corner radius | 0, 4, 6, 8 px; pills and circles | D12 |
| Gradient backgrounds | none | D1, D3 |
| Shadows | only on overlays (dialog, menu, listbox, tooltip, toast, fixed layers) | D12 |

The raw-color lint already blocks colors outside the tokens at the source.

## 2. Judged (by a person or the AI reviewer)

Score each question 0–2: 0 is a clear failure, 1 is partly met, 2 is met. Give a screenshot region as evidence for anything below 2.

**Generic look**
1. **Template smell.** Could you tell this apart from a Bootstrap or Material admin theme with the logo removed? Watch for big rounded cards with drop shadows, a colored hero band, a jumbotron welcome, stat tiles with large icons in colored circles, or uniform large padding everywhere.
2. **Slide-deck smell.** Does the screen look like a presentation slide? Watch for centered big headings, few large numbers floating in white space, decorative icons, or a layout built for looking at rather than working in.
3. **AI-slop smell.** Watch for purple or indigo gradients, glassmorphism, emoji or sparkle icons as decoration, vague marketing copy ("Unlock insights"), and placeholder or lorem ipsum data. Another sign: everything is equally emphasized, so nothing leads.

**Working-tool qualities**
4. **Density.** Does the screen fit the work? A list shows at least 12 rows at 1440×900 in compact density. Forms keep labels close to their fields, and no row or card wastes half its height on padding.
5. **Hierarchy.** Is there one clear primary action? Can you find the page title, scope and state in the header row in one glance (PageHeader)?
6. **Alignment.** Numbers are right-aligned with tabular figures. Columns, labels and edges line up on a 4 px grid. Totals sit under the columns they sum.
7. **Domain truth.** Turkish terms are correct. Money is `₺1.234,56` and negatives use −. Dates are `05.12.2026`. Figures that should agree do agree, for example a cash card and the cash forecast.
8. **States.** Are the empty, loading, error and permission-denied states designed rather than left blank? Does a long name truncate rather than break the layout?

**Against the Stitch design**
9. **Layout match.** Are the same regions in the same places, such as header actions, the filter bar, the sticky totals and side panels?
10. **Detail match.** Are the same columns, tab counts, chips and footer figures present? List each difference as web (fixable in the UI), data (needs the API) or out of V1.

A screen is ready when questions 1–3 score 2 and the total is at least 16 of 20.

## 3. Reporting

For each finding, write one line:
- `[ekran] [soru no] what is wrong → what it should be`, with the screenshot file and region.
- Mark package-level causes (a component, a token, density) separately from screen-level ones, because they go to different repositories.
