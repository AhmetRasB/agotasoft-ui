import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { create } from '../bin.mjs';

test('copies the template and writes the name and @agotasoft versions', () => {
  const target = join(mkdtempSync(join(tmpdir(), 'agota-create-')), 'My New App');
  create(target, { version: '0.3.1' });
  const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'my-new-app');
  assert.equal(pkg.dependencies['@agotasoft/ui'], '^0.3.1');
  assert.ok(existsSync(join(target, '.gitignore')));
  assert.ok(existsSync(join(target, 'src/App.tsx')));
});

test('refuses to write into a non-empty directory', () => {
  const target = mkdtempSync(join(tmpdir(), 'agota-create-'));
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, 'existing.txt'), 'x');
  assert.throws(() => create(target), /not empty/);
});

test('runs as a CLI through a symlink (how npx calls it)', async () => {
  const { execFileSync } = await import('node:child_process');
  const { symlinkSync } = await import('node:fs');
  const dir = mkdtempSync(join(tmpdir(), 'agota-create-bin-'));
  const link = join(dir, 'create');
  symlinkSync(new URL('../bin.mjs', import.meta.url).pathname, link);
  const out = execFileSync(process.execPath, [link, join(dir, 'app')], { encoding: 'utf8' });
  assert.match(out, /Created:/);
  assert.ok(existsSync(join(dir, 'app/package.json')));
});

// create writes ^<its own version> for @agotasoft/* packages, so all three must share one version.
test('tokens, ui and create are released as one fixed version group', () => {
  const root = new URL('../../../', import.meta.url);
  const config = JSON.parse(readFileSync(new URL('.changeset/config.json', root), 'utf8'));
  const group = config.fixed.find((g) => g.includes('@agotasoft/create')) ?? [];
  assert.deepEqual([...group].sort(), ['@agotasoft/create', '@agotasoft/tokens', '@agotasoft/ui']);
});

test('the starter carries the agent rules and recipes, and passes agotasoft-check', async () => {
  const { execFileSync } = await import('node:child_process');
  const template = new URL('../template/', import.meta.url);
  // AGENTS.md is the copy shipped in @agotasoft/ui; keep them identical.
  assert.equal(readFileSync(new URL('AGENTS.md', template), 'utf8'), readFileSync(new URL('../../ui/AGENTS.md', import.meta.url), 'utf8'));
  const target = join(mkdtempSync(join(tmpdir(), 'agota-create-')), 'app');
  create(target, { version: '0.4.0' });
  for (const file of ['AGENTS.md', 'CLAUDE.md', 'src/recipes/ListWithDetail.tsx', 'src/recipes/Dashboard.tsx', 'src/recipes/ConfirmAction.tsx']) {
    assert.ok(existsSync(join(target, file)), file);
  }
  const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.lint, 'agotasoft-check src');
  const bin = new URL('../../ui/bin/agotasoft-check.mjs', import.meta.url).pathname;
  assert.match(execFileSync(process.execPath, [bin, join(target, 'src')], { encoding: 'utf8' }), /no problems/);
});
