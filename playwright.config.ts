import { defineConfig, devices } from '@playwright/test';

/**
 * E2E config. Playwright boots the Vite dev server itself and drives Chromium
 * (mobile viewport, since Comestibles is mobile/tablet-first).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // E2E runs against the deterministic in-memory backend, never live Firestore.
    env: { VITE_USE_MOCK: 'true' },
  },
});
