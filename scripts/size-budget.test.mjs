import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measure } from './size-budget.mjs';

test('size budget: every file and total is measured against a limit', () => {
  const { rows, totals } = measure({ 'packages/tokens': { default: 1, total: 1, include: ['tokens.css'] } });
  assert.equal(rows.length, 1);
  assert.ok(rows[0].size > rows[0].limit, 'a 1-byte budget is exceeded');
  assert.equal(totals[0].limit, 1);
});
