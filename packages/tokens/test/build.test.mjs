import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generate, SHADCN } from '../scripts/build.mjs';
import { load, colors } from '../scripts/tokens.mjs';

test('tokens.css and tokens.vars.css are up to date with tokens.json', () => {
  for (const [name, content] of Object.entries(generate())) {
    assert.equal(readFileSync(new URL(`../${name}`, import.meta.url), 'utf8'), content, `${name} is stale: run the build command`);
  }
});

test('every alias resolves and every color is OKLCH', () => {
  for (const [name, value] of Object.entries(colors(load()))) assert.match(value, /^oklch\(/, name);
});

test('no dark theme (ADR-0001 D2)', () => {
  for (const name of Object.keys(generate())) {
    const css = readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
    // The compat bridge only steps aside for a host's dark mode (`:not(.dark)`); it defines nothing for it.
    assert.doesNotMatch(css.replaceAll(':not(.dark)', ''), /\.dark|prefers-color-scheme/);
  }
});

test('tokens.compat.css keeps the host palette but defines every token tokens.css does', () => {
  const { 'tokens.css': full, 'tokens.compat.css': compat } = generate();
  assert.doesNotMatch(compat, /: initial;/);
  const vars = (css) => [...css.matchAll(/^\s+(--[\w-]+):/gm)].map((m) => m[1]).filter((v) => !v.endsWith('-*'));
  const theme = (css) => css.slice(css.indexOf('@theme'), css.indexOf(':not(.dark)') > 0 ? css.indexOf('/* shadcn') : undefined);
  assert.deepEqual(vars(theme(compat)), vars(full).filter((v) => !v.includes('*')));
});

test('tokens.compat.css sets the shadcn variables to the literal token values, outside dark mode', () => {
  const { 'tokens.compat.css': compat } = generate();
  const bridge = compat.slice(compat.indexOf(':root:not(.dark) {'));
  const all = colors(load());
  for (const name of SHADCN) {
    assert.ok(bridge.includes(`  --${name}: ${all[name]};`), name);
  }
  assert.doesNotMatch(bridge, /var\(/);
});
