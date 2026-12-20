#!/usr/bin/env node
// Builds the machine-readable component catalog (ADR-0004) from three sources, so it cannot drift from the code:
// - props and their docs: the compiled type declarations in dist/*.d.ts
// - guidance (status, when to use, do/don't, accessibility): guidelines/<Name>.json
// - usage: examples/<Name>.tsx, typechecked by `pnpm typecheck`
// Writes components.json and llms.txt next to package.json. `--check` validates without writing.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const read = (rel) => readFileSync(PKG + rel, 'utf8');
const STATUSES = ['alpha', 'beta', 'stable'];
const LIST_FIELDS = ['whenToUse', 'whenNotToUse', 'do', 'dont', 'accessibility'];

/** Splits on commas that are not inside <>, (), {} or []. */
function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if ('<({['.includes(c)) depth++;
    else if ('>)}]'.includes(c) && text[i - 1] !== '=') depth--;
    else if (c === ',' && depth === 0) {
      parts.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(text.slice(start).trim());
  return parts.filter(Boolean);
}

const cleanDoc = (doc) =>
  doc
    .replace(/^\/\*\*|\*\/$/g, '')
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .filter(Boolean)
    .join(' ');

/** All exported interfaces in dist/*.d.ts: name → { extends: string[], members: [{ name, type, required, description }] } */
export function parseDeclarations(distDir = PKG + 'dist/') {
  const interfaces = new Map();
  const functions = new Map();
  const aliases = new Map();
  for (const file of readdirSync(distDir).filter((f) => f.endsWith('.d.ts'))) {
    const lines = readFileSync(distDir + file, 'utf8').split('\n');
    let doc = '';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*\/\*\*/.test(line)) {
        doc = line;
        while (!doc.includes('*/') && i + 1 < lines.length) doc += '\n' + lines[++i];
        continue;
      }
      const iface = /^export interface (\w+)(?:<[^>]*>)?(?: extends (.+))? \{$/.exec(line);
      if (iface) {
        const members = [];
        let memberDoc = '';
        for (i++; i < lines.length && lines[i] !== '}'; i++) {
          const m = lines[i];
          if (/^\s{4}\/\*\*/.test(m)) {
            memberDoc = m;
            while (!memberDoc.includes('*/') && i + 1 < lines.length) memberDoc += '\n' + lines[++i];
            continue;
          }
          const member = /^\s{4}(['\w-]+)(\?)?: (.+?);?$/.exec(m);
          if (member) {
            let type = member[3];
            // Multi-line member types (object literals) continue until the indentation returns.
            while (/[{(<]$/.test(type) && i + 1 < lines.length && lines[i + 1] !== '}') type += ' ' + lines[++i].trim();
            members.push({ name: member[1].replace(/'/g, ''), type: type.replace(/;$/, ''), required: !member[2], description: memberDoc ? cleanDoc(memberDoc) : '' });
          }
          memberDoc = '';
        }
        interfaces.set(iface[1], { extends: iface[2] ? splitTopLevel(iface[2]) : [], members, description: doc ? cleanDoc(doc) : '' });
        doc = '';
        continue;
      }
      const alias = /^export type (\w+) = (.+);$/.exec(line);
      if (alias) aliases.set(alias[1], { definition: alias[2], description: doc ? cleanDoc(doc) : '' });
      const fn = /^export declare (?:function|const) (\w+)/.exec(line);
      if (fn) {
        functions.set(fn[1], { description: doc ? cleanDoc(doc) : '', signature: line.replace(/^export declare /, '') });
      }
      if (line.trim() && !/^\s*\/\*\*/.test(line)) doc = '';
    }
  }
  return { interfaces, functions, aliases };
}

/** Own members plus members of extended interfaces declared in this package; foreign bases (HTML attributes) are listed. */
function resolveProps(name, interfaces) {
  const iface = interfaces.get(name);
  if (!iface) return null;
  const props = [...iface.members];
  const inherits = [];
  for (const base of iface.extends) {
    const local = interfaces.get(base.replace(/<.*$/, ''));
    if (local) props.push(...local.members.filter((m) => !props.some((p) => p.name === m.name)));
    else inherits.push(base);
  }
  return { props, inherits };
}

/** Value exports of src/index.ts that start with a capital letter are components. */
export function exportedComponents() {
  const index = read('src/index.ts');
  const names = [];
  for (const m of index.matchAll(/^export \{([^}]+)\} from/gm)) {
    for (const n of m[1].split(',').map((s) => s.trim())) if (/^[A-Z]/.test(n)) names.push(n);
  }
  return names;
}

export function buildCatalog() {
  const pkg = JSON.parse(read('package.json'));
  const { interfaces, functions, aliases } = parseDeclarations();
  const errors = [];
  const guidelineFiles = readdirSync(PKG + 'guidelines').filter((f) => f.endsWith('.json'));
  const guidelines = new Map(guidelineFiles.map((f) => [f.replace(/\.json$/, ''), JSON.parse(read('guidelines/' + f))]));
  const components = exportedComponents();
  const known = new Set([...components, 'formatters', 'formatMoney']);

  for (const name of components) if (!guidelines.has(name)) errors.push(`${name}: missing guidelines/${name}.json`);
  for (const name of guidelines.keys()) if (name !== 'formatters' && !components.includes(name)) errors.push(`guidelines/${name}.json: no such export`);

  const entries = [];
  for (const [name, g] of guidelines) {
    const where = `guidelines/${name}.json`;
    if (g.name !== name) errors.push(`${where}: name must be "${name}"`);
    if (!STATUSES.includes(g.status)) errors.push(`${where}: status must be one of ${STATUSES.join(', ')}`);
    if (!g.summary) errors.push(`${where}: summary is empty`);
    for (const field of LIST_FIELDS) if (!Array.isArray(g[field]) || g[field].length === 0) errors.push(`${where}: ${field} needs at least one item`);
    for (const r of g.related ?? []) if (!known.has(r)) errors.push(`${where}: related "${r}" is not a component`);

    const exampleFile = ['tsx', 'ts'].map((ext) => `examples/${name}.${ext}`).find((f) => existsSync(PKG + f));
    if (!exampleFile) errors.push(`${name}: missing examples/${name}.tsx`);

    const entry = { ...g, import: name === 'formatters' ? `import { formatMoney, formatDate } from '${pkg.name}';` : `import { ${name} } from '${pkg.name}';` };
    if (name !== 'formatters') {
      const resolved = resolveProps(`${name}Props`, interfaces);
      const fn = functions.get(name);
      if (resolved) {
        entry.props = resolved.props;
        if (resolved.inherits.length) entry.inheritsProps = resolved.inherits;
      } else if (fn) {
        // No props interface: the signature's parameter type is the props (e.g. Code: HTMLAttributes<HTMLElement>).
        const param = /\}: ([^)]+)\)/.exec(fn.signature);
        entry.props = [];
        if (param) entry.inheritsProps = [param[1]];
      } else errors.push(`${name}: no ${name}Props interface or declaration in dist`);
      // Supporting types the props refer to (Column, Command, SidebarItem, …), so their fields are documented too.
      const types = [];
      const queue = (entry.props ?? []).map((p) => p.type);
      while (queue.length) {
        for (const word of queue.shift().match(/\b[A-Z]\w+/g) ?? []) {
          if (types.some((x) => x.name === word)) continue;
          const a = aliases.get(word);
          if (a) {
            types.push({ name: word, definition: a.definition, ...(a.description ? { description: a.description } : {}) });
            continue;
          }
          const t = interfaces.get(word);
          if (!t || word.endsWith('Props')) continue;
          types.push({ name: word, members: t.members });
          queue.push(...t.members.map((m) => m.type));
        }
      }
      if (types.length) entry.types = types;
      if (fn?.description) entry.description = fn.description;
      else if (interfaces.get(`${name}Props`)?.description) entry.description = interfaces.get(`${name}Props`).description;
    } else {
      entry.functions = [...functions.entries()]
        .filter(([n]) => ['formatMoney', 'formatNumber', 'formatPercent', 'formatDate', 'formatDateTime', 'searchKey', 'collator'].includes(n))
        .map(([n, f]) => ({ name: n, signature: f.signature.replace(/;$/, ''), description: f.description }));
    }
    if (exampleFile) entry.example = read(exampleFile).trim();
    entries.push(entry);
  }

  const order = (e) => (e.name === 'formatters' ? 'zz' : e.name);
  entries.sort((a, b) => order(a).localeCompare(order(b)));
  return {
    errors,
    catalog: {
      package: pkg.name,
      version: pkg.version,
      install: `pnpm add ${pkg.name}`,
      css: ['@import "@agotasoft/ui/fonts.css";', '@import "tailwindcss";', '@import "@agotasoft/ui/styles.css";'],
      rules: read('AGENTS.md')
        .split('\n')
        .filter((l) => l.startsWith('- '))
        .map((l) => l.slice(2)),
      components: entries.filter((e) => e.name !== 'formatters'),
      utilities: entries.filter((e) => e.name === 'formatters'),
    },
  };
}

const bullets = (items) => items.map((i) => `- ${i}`).join('\n');

export function toLlmsTxt(catalog) {
  const out = [
    `# ${catalog.package} ${catalog.version}`,
    '',
    '> React 19 + Tailwind 4 components for Turkish business apps (₺1.234,56, 05.12.2026). Colors come only from @agotasoft/tokens. Machine-readable version: components.json in the same package.',
    '',
    '## Setup',
    '',
    '```bash',
    catalog.install,
    '```',
    '',
    '```css',
    ...catalog.css,
    '```',
    '',
    '## Rules',
    '',
    bullets(catalog.rules),
    '',
    '## Components',
    '',
    ...catalog.components.map((c) => `- [${c.name}](#${c.name.toLowerCase()}) (${c.status}): ${c.summary}`),
    '- [formatters](#formatters): ' + catalog.utilities[0].summary,
    '',
  ];
  for (const c of [...catalog.components, ...catalog.utilities]) {
    out.push(`## ${c.name}`, '', `Status: ${c.status}. ${c.summary}`, '', '```ts', c.import, '```', '');
    if (c.props?.length || c.inheritsProps?.length) {
      out.push('Props:', '');
      for (const p of c.props ?? []) out.push(`- \`${p.name}${p.required ? '' : '?'}: ${p.type}\`${p.description ? ` — ${p.description}` : ''}`);
      if (c.inheritsProps?.length) out.push(`- Also accepts: ${c.inheritsProps.map((t) => `\`${t}\``).join(', ')}`);
      out.push('');
    }
    for (const t of c.types ?? []) {
      if (t.definition) {
        out.push(`\`type ${t.name} = ${t.definition}\`${t.description ? ` — ${t.description}` : ''}`, '');
        continue;
      }
      out.push(`\`${t.name}\`:`, '');
      for (const p of t.members) out.push(`- \`${p.name}${p.required ? '' : '?'}: ${p.type}\`${p.description ? ` — ${p.description}` : ''}`);
      out.push('');
    }
    if (c.functions) {
      for (const f of c.functions) out.push(`- \`${f.signature}\`${f.description ? ` — ${f.description}` : ''}`);
      out.push('');
    }
    out.push('Use when:', '', bullets(c.whenToUse), '', 'Do not use when:', '', bullets(c.whenNotToUse), '');
    out.push('Do:', '', bullets(c.do), '', "Don't:", '', bullets(c.dont), '', 'Accessibility:', '', bullets(c.accessibility), '');
    if (c.example) out.push('Example:', '', '```tsx', c.example, '```', '');
  }
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { errors, catalog } = buildCatalog();
  if (errors.length) {
    console.error(`Catalog errors:\n${errors.map((e) => `  ${e}`).join('\n')}`);
    process.exit(1);
  }
  if (!process.argv.includes('--check')) {
    writeFileSync(PKG + 'components.json', JSON.stringify(catalog, null, 2) + '\n');
    writeFileSync(PKG + 'llms.txt', toLlmsTxt(catalog));
  }
  console.log(`Catalog: ${catalog.components.length} components, ${catalog.utilities.length} utility group.`);
}
