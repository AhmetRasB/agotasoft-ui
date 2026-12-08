#!/usr/bin/env node
// Raw-color lint (ADR-0001 D1–D4): colors come from @agotasoft/tokens only.
// - Banned everywhere: hex colors (#abc, #aabbcc, #aabbccdd), rgb()/rgba()/hsl()/hsla(), arbitrary Tailwind colors (-[#…], -[rgb…], -[oklch…]).
// - Also banned outside packages/tokens: raw oklch()/oklab()/lab()/lch() values (use a token instead).
// Exempt: node_modules, test files, this script, the color conversion module, the consumer lint rules (they contain the patterns). Allowlist: scripts/no-raw-colors.allow.json
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const EXTENSIONS = new Set(['.css', '.scss', '.html', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.mdx', '.svg', '.vue']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'storybook-static', '.turbo', 'coverage', 'playwright-report', 'test-results']);
const EXEMPT = [/\.test\.[cm]?[jt]sx?$/, /^scripts\/no-raw-colors\.mjs$/, /^packages\/tokens\/scripts\/color\.mjs$/, /^packages\/ui\/lint\/rules\.mjs$/];

const EVERYWHERE = [
  [/#[0-9a-fA-F]{3,8}\b/g, 'hex color'],
  [/\b(?:rgba?|hsla?)\(/g, 'rgb/hsl()'],
  [/-\[(?:#|rgb|hsl|oklch|oklab|color\()/g, 'arbitrary Tailwind color'],
];
const OUTSIDE_TOKENS = [[/\b(?:oklch|oklab|lab|lch)\(/g, 'raw color value (use a token)']];

const allowPath = join(ROOT, 'scripts/no-raw-colors.allow.json');
const allow = existsSync(allowPath) ? JSON.parse(readFileSync(allowPath, 'utf8')) : {};

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (EXTENSIONS.has(extname(name))) yield path;
  }
}

/** Returns the violations in a text: [{ line, rule, match }] */
export function scan(text, { tokensPackage = false } = {}) {
  const rules = tokensPackage ? EVERYWHERE : [...EVERYWHERE, ...OUTSIDE_TOKENS];
  const result = [];
  text.split('\n').forEach((line, i) => {
    for (const [re, rule] of rules) {
      for (const m of line.matchAll(re)) result.push({ line: i + 1, rule, match: m[0] });
    }
  });
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const violations = [];
  for (const path of files(ROOT)) {
    const rel = relative(ROOT, path);
    if (EXEMPT.some((re) => re.test(rel))) continue;
    for (const v of scan(readFileSync(path, 'utf8'), { tokensPackage: rel.startsWith('packages/tokens/') })) {
      if ((allow[rel] ?? []).includes(v.match)) continue;
      violations.push(`${rel}:${v.line}  ${v.rule}: ${v.match}`);
    }
  }
  if (violations.length) {
    console.error(`Raw colors: ${violations.length} violation(s)\n${violations.join('\n')}`);
    process.exit(1);
  }
  console.log('Raw colors: no violations.');
}
