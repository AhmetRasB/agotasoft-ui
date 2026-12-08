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
