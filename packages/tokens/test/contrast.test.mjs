// WCAG 2.2 AA contrast test for the pairs in tokens.json. No dependencies (node:test).
// Text ≥ 4.5:1 (1.4.3), non-text UI elements ≥ 3:1 (1.4.11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colors } from '../scripts/tokens.mjs';
import { parseOklch, contrast, inGamut, hexToOklch } from '../scripts/color.mjs';

const C = Object.fromEntries(Object.entries(colors()).map(([k, v]) => [k, parseOklch(v)]));
const TEXT = 4.5;
const UI = 3;

const statuses = ['success', 'warning', 'danger', 'idle', 'info', 'ai', 'confidence-high', 'confidence-medium', 'confidence-low'];
const surfaces = ['background', 'card'];

/** [foreground, background, threshold, description] */
export const PAIRS = [
  ['foreground', 'background', TEXT, 'body text'],
  ['foreground', 'card', TEXT, 'card text'],
  ['foreground', 'muted', TEXT, 'text on muted'],
  ['muted-foreground', 'background', TEXT, 'secondary text'],
  ['muted-foreground', 'card', TEXT, 'secondary text, card'],
  ['muted-foreground', 'muted', TEXT, 'secondary text, muted'],
  ['primary-foreground', 'primary', TEXT, 'primary button'],
  ['primary-foreground', 'primary-hover', TEXT, 'primary button hover'],
  ['primary-foreground', 'primary-pressed', TEXT, 'primary button pressed'],
  ['destructive-foreground', 'destructive', TEXT, 'destructive button'],
  ['link', 'background', TEXT, 'link'],
  ['link', 'card', TEXT, 'link, card'],
  ['link', 'muted', TEXT, 'link, muted'],
  ...statuses.map((s) => [`${s}-fg`, `${s}-bg`, TEXT, `status badge: ${s}`]),
  ...statuses.flatMap((s) => surfaces.map((z) => [`${s}-fg`, z, TEXT, `status text on surface: ${s}`])),
  ['input', 'background', UI, 'form border'],
  ['input', 'card', UI, 'form border, card'],
  ['ring', 'background', UI, 'focus ring'],
  ['ring', 'card', UI, 'focus ring, card'],
  ['primary', 'background', UI, 'primary button boundary'],
];

const rows = [];

for (const [fg, bg, threshold, description] of PAIRS) {
  test(`${fg} / ${bg} ≥ ${threshold}:1 (${description})`, () => {
    assert.ok(C[fg], `undefined token: ${fg}`);
    assert.ok(C[bg], `undefined token: ${bg}`);
    const ratio = contrast(C[fg], C[bg]);
    rows.push({ fg, bg, ratio: ratio.toFixed(2), threshold, result: ratio >= threshold ? 'PASS' : 'FAIL' });
    assert.ok(ratio >= threshold, `${fg} / ${bg} = ${ratio.toFixed(2)}:1 < ${threshold}:1`);
  });
}

test('every color is inside the sRGB gamut (consistent across screens)', () => {
  const outside = Object.entries(C).filter(([, c]) => !inGamut(c)).map(([k]) => k);
  assert.deepEqual(outside, []);
});

test('cobalt token matches the brand color #3271E5 (ΔL, ΔC < 0.005, ΔH < 1°)', () => {
  const brand = hexToOklch('#3271E5');
  assert.ok(Math.abs(C.cobalt.l - brand.l) < 0.005);
  assert.ok(Math.abs(C.cobalt.c - brand.c) < 0.005);
  assert.ok(Math.abs(C.cobalt.h - brand.h) < 1);
});

test('neutral scale 50 → 950 darkens monotonically, hue 260', () => {
  const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => C[`neutral-${n}`]);
  steps.forEach((c) => assert.equal(c.h, 260));
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i].l < steps[i - 1].l);
});

test.after(() => {
  if (process.env.CONTRAST_TABLE) {
    console.log('\n| Foreground | Background | Ratio | Threshold | Result |\n|---|---|---:|---:|---|');
    for (const r of rows) console.log(`| ${r.fg} | ${r.bg} | ${r.ratio}:1 | ${r.threshold}:1 | ${r.result} |`);
  }
});
