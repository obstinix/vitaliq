import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testIgnore: 'showcase.spec.js',
  workers: 1,
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:8000',
    channel: process.env.E2E_CHANNEL || undefined,
    trace: 'retain-on-failure',
    actionTimeout: 8_000,
    launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(process.env.E2E_ANGLE ? [`--use-angle=${process.env.E2E_ANGLE}`] : [])] },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
});
