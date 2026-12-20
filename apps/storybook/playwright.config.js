import { defineConfig, devices } from '@playwright/test';

// Visual baselines are generated on Linux amd64 (Playwright Docker image); CI uses the same image and architecture.
export default defineConfig({
  testDir: 'e2e',
  snapshotPathTemplate: '{testDir}/__snapshots__/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:6007', locale: 'en-US' },
  // Baselines and CI render in the same Docker image on amd64 (`pnpm e2e:update` forces --platform linux/amd64; arm64 Chromium draws text
  // a few pixels differently), so pixels are deterministic: allow no changed pixel. A ratio (0.001, ~786 px of a 1024x768 shot) let a 1 px
  // border round a sidebar row and a text colour change pass unnoticed (0.19.0).
  expect: { toHaveScreenshot: { maxDiffPixels: 0, threshold: 0, animations: 'disabled' } },
  // Visual baselines and axe run in Chromium; behaviour runs in all three engines of the browser support matrix (ADR-0003).
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 768 } } },
    { name: 'firefox', testMatch: /interactions\.spec\.js/, use: { ...devices['Desktop Firefox'], viewport: { width: 1024, height: 768 } } },
    { name: 'webkit', testMatch: /interactions\.spec\.js/, use: { ...devices['Desktop Safari'], viewport: { width: 1024, height: 768 } } },
  ],
  webServer: { command: 'node e2e/server.mjs', url: 'http://127.0.0.1:6007/index.json', reuseExistingServer: !process.env.CI },
});
