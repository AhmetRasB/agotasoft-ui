// ESLint plugin (flat config) with the same rules as `agotasoft-check`, for projects that already run ESLint.
//   import agotasoft from '@agotasoft/ui/eslint';
//   export default [agotasoft.configs.recommended];
import { check, RULES } from './rules.mjs';

const rules = Object.fromEntries(
  RULES.map((r) => [
    r.id,
    {
      meta: { type: 'problem', docs: { description: r.description }, schema: [] },
      create(context) {
        return {
          Program() {
            for (const v of check(context.sourceCode.text, { rules: [r.id] })) {
              context.report({
                loc: { start: { line: v.line, column: v.column - 1 }, end: { line: v.line, column: v.column - 1 + v.match.length } },
                message: v.message,
              });
            }
          },
        };
      },
    },
  ]),
);

const plugin = { meta: { name: '@agotasoft/ui/eslint' }, rules, configs: {} };
plugin.configs.recommended = {
  plugins: { agotasoft: plugin },
  rules: { 'agotasoft/no-raw-colors': 'error', 'agotasoft/prefer-components': 'warn', 'agotasoft/use-formatters': 'warn', 'agotasoft/compat-theme': 'error' },
};

export default plugin;
