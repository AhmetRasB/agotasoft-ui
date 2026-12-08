#!/usr/bin/env node
// npx agotasoft-check [paths…]: flags raw colors, hand-made buttons/tables/dialogs and hand-formatted numbers (ADR-0004).
// Default path: src. Exit code 1 when anything is found. Silence a line with `agotasoft-allow <rule-id>`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { check, RULES } from '../lint/rules.mjs';

const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.mdx', '.vue', '.svelte']);
const SKIP = new Set(['node_modules', 'dist', 'build', '.git', 'coverage', 'storybook-static']);
const TEST = /\.(test|spec|stories)\.[cm]?[jt]sx?$/;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage: agotasoft-check [paths…]\n\nRules:\n${RULES.map((r) => `  ${r.id}: ${r.description}`).join('\n')}`);
  process.exit(0);
}

function* walk(path) {
  const stat = statSync(path, { throwIfNoEntry: false });
  if (!stat) return;
  if (stat.isFile()) {
    yield path;
    return;
  }
  for (const name of readdirSync(path)) {
    if (SKIP.has(name)) continue;
    yield* walk(join(path, name));
  }
}

const roots = args.length ? args : ['src'];
let count = 0;
let files = 0;
for (const root of roots) {
  for (const file of walk(root)) {
    if (!EXTENSIONS.has(extname(file)) || TEST.test(file)) continue;
    files++;
    for (const v of check(readFileSync(file, 'utf8'))) {
      count++;
      console.log(`${relative(process.cwd(), file)}:${v.line}:${v.column}  ${v.rule}  ${v.message}  (${v.match.trim()})`);
    }
  }
}
console.log(count ? `\n${count} problem${count === 1 ? '' : 's'} in ${files} files.` : `agotasoft-check: ${files} files, no problems.`);
process.exit(count ? 1 : 0);
