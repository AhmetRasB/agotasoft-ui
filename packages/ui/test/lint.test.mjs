import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Linter } from 'eslint';
import { check } from '../lint/rules.mjs';
import plugin from '../lint/eslint.mjs';

const ids = (text) => check(text).map((v) => v.rule);

test('no-raw-colors: hex, rgb, arbitrary and default palette classes', () => {
  assert.deepEqual(ids('<div className="bg-[#3271e5]" />'), ['no-raw-colors']);
  assert.deepEqual(ids('color: #fff;'), ['no-raw-colors']);
  assert.deepEqual(ids("style={{ color: 'rgb(0 0 0)' }}"), ['no-raw-colors']);
  assert.deepEqual(ids('<p className="text-red-500 hover:bg-sky-100" />'), ['no-raw-colors', 'no-raw-colors']);
  assert.deepEqual(ids('color: oklch(0.5 0.1 260);'), ['no-raw-colors']);
});

test('no-raw-colors: token classes, anchors and ids pass', () => {
  assert.deepEqual(ids('<div className="bg-primary text-muted-foreground border-border bg-success-bg" />'), []);
  assert.deepEqual(ids('<a href="#add">x</a>'), []);
  assert.deepEqual(ids('<Link to="#face" />'), []);
  assert.deepEqual(ids('color: var(--color-primary);'), []);
});

test('prefer-components and use-formatters', () => {
  assert.deepEqual(ids('<button onClick={f}>Kaydet</button>'), ['prefer-components']);
  assert.deepEqual(ids('<Button onClick={f}>Kaydet</Button>'), []);
  assert.deepEqual(ids('<table>'), ['prefer-components']);
  assert.deepEqual(ids('total.toFixed(2)'), ['use-formatters']);
  assert.deepEqual(ids("amount.toLocaleString('tr-TR')"), ['use-formatters']);
  assert.deepEqual(ids('a.name.localeCompare(b.name)'), ['use-formatters']);
});

test('prefer-components: raw form controls and file inputs, except hidden inputs', () => {
  assert.deepEqual(ids('<input name="q" />'), ['prefer-components']);
  assert.deepEqual(ids('<select name="c">'), ['prefer-components']);
  assert.deepEqual(ids('<textarea rows={3} />'), ['prefer-components']);
  assert.deepEqual(ids('<input type="hidden" name="id" />'), []);
  assert.deepEqual(ids("<input type='file' />"), ['prefer-components']);
  assert.deepEqual(ids('<div role="alertdialog">'), ['prefer-components']);
  assert.deepEqual(ids('<TextField name="q" /><Select /><TextArea />'), []);
});

test('agotasoft-allow silences one rule on the same or the next line', () => {
  assert.deepEqual(ids('<button>x</button> {/* agotasoft-allow prefer-components */}'), []);
  assert.deepEqual(ids('// agotasoft-allow use-formatters\nconst s = n.toFixed(1);'), []);
  assert.deepEqual(ids('// agotasoft-allow use-formatters\nconst c = "#fff";'), ['no-raw-colors']);
});

test('ESLint plugin reports the same findings with locations', () => {
  const linter = new Linter();
  const messages = linter.verify(
    'const a = <button className="text-red-500">x</button>;\nconst b = n.toFixed(2);\n',
    [{ files: ['**/*.jsx'], languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } }, { files: ['**/*.jsx'], ...plugin.configs.recommended }],
    'x.jsx',
  );
  assert.deepEqual(
    messages.map((m) => [m.ruleId, m.line, m.severity]),
    [
      ['agotasoft/prefer-components', 1, 1],
      ['agotasoft/no-raw-colors', 1, 2],
      ['agotasoft/use-formatters', 2, 1],
    ],
  );
});

test('agotasoft-check CLI exits 1 with file:line output, 0 when clean', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agota-check-'));
  mkdirSync(join(dir, 'src'));
  writeFileSync(join(dir, 'src/App.tsx'), 'export const A = () => <div className="bg-primary" />;\n');
  const bin = new URL('../bin/agotasoft-check.mjs', import.meta.url).pathname;
  assert.match(execFileSync(process.execPath, [bin], { cwd: dir, encoding: 'utf8' }), /no problems/);
  writeFileSync(join(dir, 'src/Bad.tsx'), 'export const B = () => <button className="bg-blue-500" />;\n');
  try {
    execFileSync(process.execPath, [bin], { cwd: dir, encoding: 'utf8' });
    assert.fail('expected exit 1');
  } catch (e) {
    assert.equal(e.status, 1);
    assert.match(e.stdout, /src\/Bad\.tsx:1:\d+ {2}prefer-components/);
    assert.match(e.stdout, /no-raw-colors/);
  }
});

test('comments are not checked; strings still are', () => {
  assert.deepEqual(ids('// fixes #2500 and #fff\nconst a = 1;'), []);
  assert.deepEqual(ids('/* Brain #2614\n * see #abc, <button> example\n */\nconst a = 1;'), []);
  assert.deepEqual(ids('<div>{/* #2500 */}</div>'), []);
  assert.deepEqual(ids('<!-- #fff --><p>x</p>'), []);
  assert.deepEqual(ids('const u = "https://x.test"; const c = "#fff"; // ok'), ['no-raw-colors']);
  assert.deepEqual(ids("const c = '#fff'; // #2500"), ['no-raw-colors']);
  assert.deepEqual(ids('/* a */ const c = "#fff";'), ['no-raw-colors']);
});

test('findings keep their real line and column after comments', () => {
  const [f] = check('/* one\n two */ const c = "#fff";');
  assert.equal(f.line, 2);
  assert.equal(f.column, 20);
});

test('compat-theme: a template @theme after the compat import must not redefine tokens', () => {
  const css = [
    '@import "tailwindcss";',
    '@import "@agotasoft/ui/styles.compat.css";',
    '@theme inline {',
    '  --color-primary: var(--primary);',
    '  --color-border: var(--color-neutral-200);',
    '  --font-sans: var(--font-geist-sans);',
    '  --color-chart-1: var(--chart-1);',
    '  /* --font-mono: x; */',
    '}',
  ].join('\n');
  const found = check(css, { rules: ['compat-theme'] });
  assert.deepEqual(found.map((f) => [f.match, f.line, f.column]), [['--color-border', 5, 3], ['--font-sans', 6, 3]]);
  assert.match(found[0].message, /sets --border/);
});

test('compat-theme: silent without the compat import, and with agotasoft-allow', () => {
  assert.equal(check('@theme { --font-sans: x; }', { rules: ['compat-theme'] }).length, 0);
  const css = '@import "@agotasoft/tokens/tokens.compat.css";\n@theme {\n  /* agotasoft-allow compat-theme */\n  --font-sans: x;\n  --font-mono: y;\n}';
  assert.deepEqual(check(css, { rules: ['compat-theme'] }).map((f) => f.match), ['--font-mono']);
});
