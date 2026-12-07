import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scan } from './no-raw-colors.mjs';

test('hex, rgb and arbitrary Tailwind colors are caught', () => {
  const rules = scan('a{color:#3271E5} b{color:rgb(0 0 0)} <i class="bg-[#fff]">').map((x) => x.rule);
  assert.deepEqual(rules, ['hex color', 'hex color', 'rgb/hsl()', 'arbitrary Tailwind color']);
});

test('raw oklch is banned outside tokens, allowed in the tokens package', () => {
  assert.equal(scan('color: oklch(0.5 0.1 260)').length, 1);
  assert.equal(scan('color: oklch(0.5 0.1 260)', { tokensPackage: true }).length, 0);
});

test('harmless uses such as var() and id selectors pass', () => {
  assert.equal(scan('color: var(--color-primary); #main-content { } href="#section-2"').length, 0);
});
