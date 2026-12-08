// For every Storybook story: axe (zero critical and serious violations, ADR-0001 D15) and visual regression.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const index = JSON.parse(readFileSync(new URL('../storybook-static/index.json', import.meta.url), 'utf8'));
const stories = Object.values(index.entries).filter((e) => e.type === 'story');
const densities = ['compact', 'default', 'comfortable'];

for (const s of stories) {
  test.describe(s.id, () => {
    test('axe', async ({ page }) => {
      await page.goto(`/iframe.html?id=${s.id}&viewMode=story`);
      await page.locator('#storybook-root > *').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const result = await new AxeBuilder({ page }).include('#storybook-root').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      const severe = result.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      expect(severe.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });

    for (const d of densities) {
      test(`visual ${d}`, async ({ page }) => {
        await page.goto(`/iframe.html?id=${s.id}&viewMode=story&globals=density:${d}`);
        await page.locator('#storybook-root > *').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        // Overlays (tag "fullpage") live in the top layer, so the whole viewport is captured.
        const target = s.tags?.includes('fullpage') ? page : page.locator('#storybook-root');
        await expect(target).toHaveScreenshot(`${s.id}--${d}.png`);
      });
    }
  });
}
