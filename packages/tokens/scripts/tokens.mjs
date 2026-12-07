// Reads tokens.json and resolves aliases. Shared by the build script and the tests.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SOURCE = fileURLToPath(new URL('../tokens.json', import.meta.url));

export function load() {
  return JSON.parse(readFileSync(SOURCE, 'utf8'));
}

/** Returns a group's tokens as [name, raw value] pairs (keys starting with `$` are skipped). */
export function group(tokens, name) {
  return Object.entries(tokens[name] ?? {})
    .filter(([k]) => !k.startsWith('$'))
    .map(([k, v]) => [k, v.$value]);
}

/** Theme groups: CSS variable name is `--<group>-<key>` (`--<group>` when the key is empty). */
export function themeGroups(tokens) {
  return Object.keys(tokens).filter((k) => !k.startsWith('$'));
}

export const cssName = (g, k) => (k ? `--${g}-${k}` : `--${g}`);

const ALIAS = /^\{([\w-]+)\.([\w-]*)\}$/;

/** "{color.cobalt}" → var(--color-cobalt) */
export function cssValue(value) {
  const m = String(value).match(ALIAS);
  return m ? `var(${cssName(m[1], m[2])})` : value;
}

/** Resolves an alias all the way down (with cycle protection). */
export function resolve(tokens, value, path = []) {
  const m = String(value).match(ALIAS);
  if (!m) return value;
  const key = `${m[1]}.${m[2]}`;
  if (path.includes(key)) throw new Error(`Alias cycle: ${[...path, key].join(' → ')}`);
  const target = tokens[m[1]]?.[m[2]];
  if (!target) throw new Error(`Undefined alias: ${value}`);
  return resolve(tokens, target.$value, [...path, key]);
}

/** Returns every color resolved, as { name: 'oklch(...)' }. */
export function colors(tokens = load()) {
  return Object.fromEntries(group(tokens, 'color').map(([k, v]) => [k, resolve(tokens, v)]));
}
