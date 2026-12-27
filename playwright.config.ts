import { defineConfig, devices } from '@playwright/test';

// With BASE_URL set, the tests run against that site. Without it, they start the local build.
const baseURL = process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  expect: { timeout: 10_000 },
  use: {
    baseURL: baseURL ?? 'http://localhost:3000',
    // The Chrome that is already installed, so there is no browser to download.
    channel: 'chrome',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: baseURL
    ? undefined
    : { command: 'pnpm start', url: 'http://localhost:3000/robots.txt', reuseExistingServer: !process.env.CI },
});
