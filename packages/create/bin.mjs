#!/usr/bin/env node
// npx @agotasoft/create <dir>: copies the template, writes the package name and @agotasoft versions. No network access.
import { cpSync, existsSync, readdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATE = fileURLToPath(new URL('./template', import.meta.url));
const SELF = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export function create(targetPath, { version = SELF.version } = {}) {
  const target = resolve(targetPath);
  if (existsSync(target) && readdirSync(target).length) throw new Error(`Directory is not empty: ${target}`);
  cpSync(TEMPLATE, target, { recursive: true });
  renameSync(join(target, '_gitignore'), join(target, '.gitignore'));

  const pj = join(target, 'package.json');
  const pkg = JSON.parse(readFileSync(pj, 'utf8'));
  pkg.name = basename(target).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'agotasoft-app';
  for (const name of Object.keys(pkg.dependencies)) if (name.startsWith('@agotasoft/')) pkg.dependencies[name] = `^${version}`;
  writeFileSync(pj, `${JSON.stringify(pkg, null, 2)}\n`);
  return target;
}

// npx runs the bin through a node_modules/.bin symlink, so compare real paths.
const isMain = () => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };

if (process.argv[1] && isMain()) {
  const targetPath = process.argv[2];
  if (!targetPath || targetPath.startsWith('-')) {
    console.error('Usage: npx @agotasoft/create <dir>');
    process.exit(1);
  }
  try {
    const target = create(targetPath);
    console.log(`Created: ${target}\n\n  cd ${targetPath}\n  pnpm install\n  pnpm dev\n`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
