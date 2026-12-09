import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

/** @type {import('@storybook/react-vite').StorybookConfig} */
export default {
  framework: '@storybook/react-vite',
  stories: ['../stories/Introduction.mdx', '../stories/**/*.stories.@(js|jsx|ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  // Site files (Cloudflare headers, robots) and the agent catalog at the root of ui.agotasoft.com.
  staticDirs: [
    '../public',
    { from: '../../../packages/ui/llms.txt', to: '/llms.txt' },
    { from: '../../../packages/ui/components.json', to: '/components.json' },
    { from: '../../../packages/ui/AGENTS.md', to: '/AGENTS.md' },
  ],
  core: { disableTelemetry: true },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    // Recipes live in packages/create/template, which has no dependency on @agotasoft/ui; point it at the workspace build.
    const ui = fileURLToPath(new URL('../../../packages/ui/dist/index.js', import.meta.url));
    const existing = config.resolve?.alias ?? [];
    const alias = Array.isArray(existing) ? existing : Object.entries(existing).map(([find, replacement]) => ({ find, replacement }));
    config.resolve = { ...config.resolve, alias: [...alias, { find: /^@agotasoft\/ui$/, replacement: ui }] };
    return config;
  },
};
