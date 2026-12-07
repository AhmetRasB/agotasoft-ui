import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generate } from '../scripts/build.mjs';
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
    assert.doesNotMatch(css, /\.dark|prefers-color-scheme/);
  }
});
