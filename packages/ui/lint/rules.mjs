// Consumer lint rules (ADR-0004), shared by the `agotasoft-check` CLI and the ESLint plugin.
// Text-based on purpose: works on .ts/.tsx/.js/.jsx/.css/.html without a TypeScript parser, so it runs in any project
// (including TypeScript 7 projects that typescript-eslint does not support yet).
// Silence one finding with a comment containing `agotasoft-allow <rule-id>` on the same or the previous line.
// Comments are not checked: an issue number like `#2500` or an example `<button>` in a comment is not a finding.

const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const UTILITY = 'bg|text|border|border-[trblxy]|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|decoration|shadow|accent|caret';

/** @type {{ id: string, description: string, patterns: [RegExp, string][], file?: (code: string) => { index: number, match: string, message: string }[] }[]} */
export const RULES = [
  {
    id: 'no-raw-colors',
    description: 'Colors come only from @agotasoft/tokens classes and variables.',
    patterns: [
      [/(?<![\w&/-])(?<!(?:href|to)=["'])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![\w-])/g, 'Hex color: use a token class (bg-primary, text-muted-foreground, …).'],
      [/\b(?:rgba?|hsla?)\(/g, 'rgb()/hsl() color: use a token.'],
      [/\b(?:oklch|oklab|lch|lab)\((?!\s*var\()/g, 'Raw color value: use a token.'],
      [/-\[(?:#|rgb|hsl|oklch|oklab|color\()/g, 'Arbitrary Tailwind color: use a token class.'],
      [new RegExp(`(?<![\\w-])(?:[a-z-]+:)*(?:${UTILITY})-(?:${PALETTE})-(?:50|[1-9]00|950)\\b`, 'g'), 'Default Tailwind palette color: @agotasoft/tokens disables the palette; use a token class.'],
    ],
  },
  {
    id: 'prefer-components',
    description: 'Use the @agotasoft/ui component instead of a hand-made one.',
    patterns: [
      [/<button\b/g, 'Hand-made <button>: use Button from @agotasoft/ui.'],
      [/<table\b/g, 'Hand-made <table>: use DataTable from @agotasoft/ui.'],
      [/<dialog\b|role=["'](?:alert)?dialog["']/g, 'Hand-made dialog: use Sheet or ConfirmDialog from @agotasoft/ui.'],
      [/\bwindow\.(?:alert|confirm)\(/g, 'Browser alert/confirm: use ConfirmDialog, Banner or a toast.'],
      [/<input\b(?![^>]*\btype=["'](?:hidden|file)["'])/g, 'Hand-made <input>: use TextField, Combobox, DatePicker, Checkbox, Switch or RadioGroup from @agotasoft/ui.'],
      [/<input\b(?=[^>]*\btype=["']file["'])/g, 'Hand-made file input: use FileUpload from @agotasoft/ui.'],
      [/<select\b/g, 'Hand-made <select>: use Select from @agotasoft/ui.'],
      [/<textarea\b/g, 'Hand-made <textarea>: use TextArea from @agotasoft/ui.'],
    ],
  },
  {
    id: 'use-formatters',
    description: 'Numbers, money, dates and Turkish text go through the @agotasoft/ui formatters.',
    patterns: [
      [/\.toFixed\(/g, 'toFixed(): use formatMoney / formatNumber.'],
      [/\.toLocale(?:String|DateString|TimeString)\(/g, 'toLocale…(): use formatMoney / formatNumber / formatDate / formatDateTime.'],
      [/\bnew Intl\.(?:NumberFormat|DateTimeFormat)\(/g, 'Intl formatter: use the @agotasoft/ui formatters.'],
      [/\.localeCompare\(/g, 'localeCompare(): sort Turkish text with collator.compare.'],
    ],
  },
  {
    id: 'compat-theme',
    description: 'With styles.compat.css, your own @theme must not redefine a token the components use (it wins over the token).',
    patterns: [],
    file: compatTheme,
  },
];

// shadcn names the compat entry binds (`--color-primary: var(--primary)` is fine: the variable carries the token value).
const SHARED = 'background|foreground|card|card-foreground|popover|popover-foreground|primary|primary-foreground|secondary|secondary-foreground|muted|muted-foreground|accent|accent-foreground|destructive|destructive-foreground|border|input|ring';
const THEME_DECL = new RegExp(`(--(?:color-(${SHARED})|font-sans|font-mono))\\s*:\\s*([^;}]*)`, 'g');

/**
 * In a CSS file that imports the compat entry, finds `@theme` entries that override a token: a shared color set to
 * anything but its shadcn variable, or the sans/mono font. Tailwind keeps the last `@theme` value, and the template's
 * block comes after the imports, so it would win.
 * @param {string} code comment-masked text
 * @returns {{ index: number, match: string, message: string }[]}
 */
function compatTheme(code) {
  if (!/@agotasoft\/(?:ui\/styles|tokens\/tokens)\.compat\.css/.test(code)) return [];
  const out = [];
  for (const block of code.matchAll(/@theme\b[^{;]*\{([^}]*)\}/g)) {
    const start = (block.index ?? 0) + block[0].indexOf('{') + 1;
    for (const m of block[1].matchAll(THEME_DECL)) {
      const [, name, color, value] = m;
      if (color && value.trim() === `var(--${color})`) continue;
      out.push({
        index: start + (m.index ?? 0),
        match: name,
        message: `${name} in your @theme overrides the @agotasoft token: delete it (styles.compat.css defines it${color ? ` and sets --${color}` : ''}).`,
      });
    }
  }
  return out;
}

/**
 * Blanks out comments (`//`, `/* *\/`, `<!-- -->`) with spaces, keeping line and column positions.
 * Strings are kept, so `"https://…"` is not a comment and a hex color inside a string is still found.
 * @param {string} text
 */
export function maskComments(text) {
  const out = text.split('');
  let i = 0;
  const blank = (from, to) => {
    for (let k = from; k < to; k++) if (out[k] !== '\n') out[k] = ' ';
  };
  while (i < text.length) {
    const c = text[i];
    const two = text.slice(i, i + 2);
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < text.length && text[j] !== c && (c === '`' || text[j] !== '\n')) j += text[j] === '\\' ? 2 : 1;
      i = j + 1;
    } else if (two === '//' && text[i - 1] !== ':') {
      const end = text.indexOf('\n', i);
      blank(i, end === -1 ? text.length : end);
      i = end === -1 ? text.length : end;
    } else if (two === '/*' || text.startsWith('<!--', i)) {
      const close = two === '/*' ? '*/' : '-->';
      const end = text.indexOf(close, i + 2);
      const stop = end === -1 ? text.length : end + close.length;
      blank(i, stop);
      i = stop;
    } else i++;
  }
  return out.join('');
}

const ALLOW = /agotasoft-allow\s+([\w-]+(?:[\s,]+[\w-]+)*)/;

/**
 * Finds violations in a source text.
 * @param {string} text
 * @param {{ rules?: string[] }} [options] rule ids to run (default: all)
 * @returns {{ rule: string, message: string, line: number, column: number, match: string }[]}
 */
export function check(text, { rules } = {}) {
  const active = RULES.filter((r) => !rules || rules.includes(r.id));
  const lines = text.split('\n');
  const code = maskComments(text).split('\n');
  const found = [];
  const allowedAt = (i) => {
    const allowed = new Set();
    for (const l of [lines[i - 1] ?? '', lines[i] ?? '']) {
      const m = ALLOW.exec(l);
      if (m) for (const id of m[1].split(/[\s,]+/)) allowed.add(id);
    }
    return allowed;
  };
  const masked = code.join('\n');
  for (const rule of active) {
    if (!rule.file) continue;
    for (const f of rule.file(masked)) {
      const before = masked.slice(0, f.index).split('\n');
      const line = before.length - 1;
      if (allowedAt(line).has(rule.id)) continue;
      found.push({ rule: rule.id, message: f.message, line: line + 1, column: before[line].length + 1, match: f.match });
    }
  }
  code.forEach((line, i) => {
    const allowed = allowedAt(i);
    for (const rule of active) {
      if (allowed.has(rule.id)) continue;
      // One finding per spot: `bg-[#fff]` is an arbitrary color, not also a hex color.
      const spans = [];
      for (const [re, message] of rule.patterns) {
        for (const m of line.matchAll(re)) {
          const start = m.index ?? 0;
          const end = start + m[0].length;
          if (spans.some(([s, e]) => start < e && end > s)) continue;
          spans.push([start, end]);
          found.push({ rule: rule.id, message, line: i + 1, column: start + 1, match: m[0] });
        }
      }
    }
  });
  return found;
}
