#!/usr/bin/env node
// Bundle size budget (ADR-0003): gzip size of every published JS/CSS file against size-budget.json. Run after `pnpm build`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const gz = (path) => gzipSync(readFileSync(path), { level: 9 }).length;

/** @returns {{ rows: { file: string, size: number, limit: number }[], totals: { dir: string, size: number, limit: number }[] }} */
export function measure(budget = JSON.parse(readFileSync(join(ROOT, 'size-budget.json'), 'utf8'))) {
  const rows = [];
  const totals = [];
  for (const [dir, rule] of Object.entries(budget)) {
    if (dir.startsWith('$')) continue;
    const abs = join(ROOT, dir);
    if (!existsSync(abs)) throw new Error(`${dir} does not exist; run pnpm build first`);
    const names = rule.include ?? readdirSync(abs).filter((f) => /\.(js|mjs|css)$/.test(f));
    let total = 0;
    for (const name of names) {
      const size = gz(join(abs, name));
      total += size;
      rows.push({ file: `${dir}/${name}`, size, limit: rule.files?.[name] ?? rule.default });
    }
    totals.push({ dir, size: total, limit: rule.total });
  }
  return { rows, totals };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { rows, totals } = measure();
  const over = [...rows.filter((r) => r.size > r.limit), ...totals.filter((t) => t.size > t.limit)];
  for (const t of totals) console.log(`size: ${t.dir} ${t.size} B gzip (budget ${t.limit})`);
  if (over.length) {
    console.error(`Over budget:\n${over.map((o) => `  ${o.file ?? o.dir}: ${o.size} B > ${o.limit} B`).join('\n')}`);
    process.exit(1);
  }
}
