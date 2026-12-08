# Your first screen in five minutes

For a new teammate who has never used `@agotasoft/ui`.

## 1. Create a project (1 min)

```bash
npx @agotasoft/create my-app
cd my-app
pnpm install
pnpm dev
```

You get a working shell: sidebar on desktop, tab bar on phones, and four recipe screens (`#/pano`, `#/faturalar`, `#/cari`, `#/kapanis`).

## 2. Find the closest recipe (1 min)

| Screen you need | Start from |
|---|---|
| A list with filters and a detail panel | `src/recipes/ListWithDetail.tsx` |
| A dashboard with numbers and alerts | `src/recipes/Dashboard.tsx` |
| A form with validation | `src/recipes/FormWithValidation.tsx` |
| A multi-step flow with a destructive confirm | `src/recipes/ConfirmAction.tsx` |

Copy the file, rename it, add it to `src/App.tsx`.

## 3. Swap in your data (2 min)

Replace `src/recipes/data.ts` with your API call. Keep the shapes the components expect:

- money is a `number` in lira; `DataTable` formats it with a `money` column, `Money` everywhere else;
- dates are ISO strings or `Date`; never format them by hand;
- statuses map to a `StatusChip` tone in one place (see `status.tsx`).

## 4. Check it (1 min)

```bash
pnpm lint          # agotasoft-check: raw colors, hand-made components, hand-formatted money/dates
```

Then look at the screen at phone width and tab through it with the keyboard.

## Where to look next

- Storybook: every component with when to use it, when not, do/don't and accessibility notes.
- `AGENTS.md` in your project: the rules, short. Your AI agent reads the same file.
- `node_modules/@agotasoft/ui/components.json`: the full catalog as data.
