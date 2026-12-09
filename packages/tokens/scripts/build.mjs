// tokens.json → tokens.css (Tailwind 4 @theme, palette reset), tokens.compat.css (same, palette kept) and tokens.vars.css (plain :root, no Tailwind).
// Usage: node scripts/build.mjs [--check]  (--check: fail if the generated files are out of date)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { load, group, themeGroups, cssName, cssValue } from './tokens.mjs';

const HEADER = '/* GENERATED: do not edit. Source tokens.json, command `pnpm --filter @agotasoft/tokens build`. */\n';

export function generate(t = load()) {
  const theme = themeGroups(t).flatMap((g) => group(t, g).map(([k, v]) => `  ${cssName(g, k)}: ${cssValue(v)};`));
  const nonTheme = group(t, '$non-theme').map(([k, v]) => `  --${k}: ${v};`);
  const density = Object.entries(t.$density)
    .filter(([k]) => !k.startsWith('$'))
    .map(([name, d]) => `html[data-density="${name}"] {\n${Object.entries(d).map(([k, v]) => `  --${k}: ${v};`).join('\n')}\n}`);
  const shared = [
    `:root {\n${nonTheme.join('\n')}\n}`,
    ...density,
    `@media (prefers-reduced-motion: reduce) {\n  :root {\n    --duration-fast: 0ms;\n    --duration-panel: 0ms;\n  }\n}`,
  ].join('\n\n');

  const tailwind =
    HEADER +
    '/* Tailwind 4: `@import "tailwindcss"; @import "@agotasoft/tokens/tokens.css";` */\n' +
    '/* The default Tailwind color and shadow palettes are reset: only token colors are available. */\n' +
    `@theme static {\n  --color-*: initial;\n  --shadow-*: initial;\n${theme.join('\n')}\n}\n\n${shared}\n`;
  const compat =
    HEADER +
    '/* Tailwind 4, for an existing project that keeps its own palette (gradual adoption):\n' +
    '   `@import "tailwindcss"; <your theme>; @import "@agotasoft/tokens/tokens.compat.css";`\n' +
    '   Default Tailwind colors (blue-500 …) stay; token names that also exist in your theme\n' +
    '   (primary, background, border …) take the token value when imported after it. */\n' +
    `@theme static {\n${theme.join('\n')}\n}\n\n${shared}\n`;
  const plain = HEADER + '/* The same variables for projects without Tailwind. */\n' + `:root {\n${theme.join('\n')}\n}\n\n${shared}\n`;
  return { 'tokens.css': tailwind, 'tokens.compat.css': compat, 'tokens.vars.css': plain };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [name, content] of Object.entries(generate())) {
    const path = fileURLToPath(new URL(`../${name}`, import.meta.url));
    if (check) {
      let current = '';
      try { current = readFileSync(path, 'utf8'); } catch {}
      if (current !== content) { console.error(`${name} is out of date: run the build command.`); stale++; }
    } else {
      writeFileSync(path, content);
      console.log(`wrote: ${name}`);
    }
  }
  process.exit(stale ? 1 : 0);
}
