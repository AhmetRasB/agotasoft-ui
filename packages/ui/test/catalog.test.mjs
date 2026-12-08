import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalog, exportedComponents, toLlmsTxt } from '../scripts/catalog.mjs';

// Runs after `pnpm build` (pnpm check builds first): props come from dist/*.d.ts.
const { errors, catalog } = buildCatalog();

test('every exported component has guidelines, props and an example', () => {
  assert.deepEqual(errors, []);
  const names = catalog.components.map((c) => c.name).sort();
  assert.deepEqual(names, exportedComponents().sort());
  for (const c of catalog.components) {
    assert.ok(c.example?.includes(`@agotasoft/ui`), `${c.name}: example imports the package`);
    assert.ok(Array.isArray(c.props), `${c.name}: props`);
  }
});

test('props are read from the type declarations, including inherited local interfaces', () => {
  const byName = Object.fromEntries(catalog.components.map((c) => [c.name, c]));
  const button = byName.Button;
  assert.deepEqual(button.props.map((p) => p.name).sort(), ['size', 'variant']);
  assert.deepEqual(button.inheritsProps, ['ButtonHTMLAttributes<HTMLButtonElement>']);
  // Money extends MoneyOptions from format.ts: currency and cents are documented on Money.
  assert.ok(byName.Money.props.some((p) => p.name === 'cents' && p.description.includes('KPI')));
  const table = byName.DataTable;
  assert.ok(table.props.find((p) => p.name === 'caption').required);
  assert.ok(table.types.some((t) => t.name === 'Column' && t.members.some((m) => m.name === 'total')));
  assert.ok(byName.StatusChip.types.some((t) => t.name === 'Status' && t.definition.includes("'ai'")));
});

test('llms.txt lists every component with its status, props and rules', () => {
  const text = toLlmsTxt(catalog);
  for (const c of catalog.components) assert.match(text, new RegExp(`^## ${c.name}$`, 'm'));
  assert.match(text, /^Status: beta\./m);
  assert.match(text, /- `variant\?: ButtonVariant`/);
  assert.ok(catalog.rules.length >= 8, 'rules come from AGENTS.md');
  assert.match(text, /Colors come only from tokens/);
});
