// Consumer lint rules (ADR-0004), shared by the `agotasoft-check` CLI and the ESLint plugin.
// Text-based on purpose: works on .ts/.tsx/.js/.jsx/.css/.html without a TypeScript parser, so it runs in any project
// (including TypeScript 7 projects that typescript-eslint does not support yet).
// Silence one finding with a comment containing `agotasoft-allow <rule-id>` on the same or the previous line.

const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const UTILITY = 'bg|text|border|border-[trblxy]|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|decoration|shadow|accent|caret';

/** @type {{ id: string, description: string, patterns: [RegExp, string][] }[]} */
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
];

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
  const found = [];
  lines.forEach((line, i) => {
    const allowed = new Set();
    for (const l of [lines[i - 1] ?? '', line]) {
      const m = ALLOW.exec(l);
      if (m) for (const id of m[1].split(/[\s,]+/)) allowed.add(id);
    }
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
