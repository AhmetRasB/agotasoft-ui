// Design audit for every story: type scale, weights, typefaces, radii, no gradients, shadows only on overlays.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { auditPage } from './design-audit.mjs';

const index = JSON.parse(readFileSync(new URL('../storybook-static/index.json', import.meta.url), 'utf8'));
const stories = Object.values(index.entries).filter((e) => e.type === 'story');

for (const s of stories) {
  test(`design ${s.id}`, async ({ page }) => {
    await page.goto(`/iframe.html?id=${s.id}&viewMode=story`);
    await page.locator('#storybook-root > *').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const findings = await auditPage(page, { root: s.tags?.includes('fullpage') ? 'body' : '#storybook-root' });
    expect(findings.map((f) => `${f.rule} ${f.value} @ ${f.element}`)).toEqual([]);
  });
}

test('design audit catches a generic template look', async ({ page }) => {
  await page.setContent(`
    <main style="font-family: Arial">
      <h1 style="font-size: 32px; font-weight: 700">Dashboard</h1>
      <button style="font-size: 16px; border-radius: 12px; height: 40px; background: linear-gradient(90deg, #6366f1, #a855f7); box-shadow: 0 10px 15px rgba(0,0,0,.2)">Get started</button>
      <div role="dialog" style="box-shadow: 0 16px 40px rgba(0,0,0,.2); font-family: Inter; font-size: 13px">Allowed shadow</div>
    </main>`);
  const rules = (await auditPage(page, { root: 'main' })).map((f) => f.rule).sort();
  expect(rules).toEqual(['border-radius', 'font-family', 'font-family', 'font-size', 'font-size', 'font-weight', 'gradient', 'shadow']);
});
