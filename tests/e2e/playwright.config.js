import { defineConfig } from '@playwright/test';

// Two sizes of the same journeys. One worker: they share one database and one PHP server.
export default defineConfig({
  testDir: '.',
  testIgnore: 'showcase.spec.js', // has its own settings: it needs no server or database
  workers: 1,
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:8000',
    channel: process.env.E2E_CHANNEL || undefined,
    trace: 'retain-on-failure',
    actionTimeout: 8_000,
    launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(process.env.E2E_ANGLE ? [`--use-angle=${process.env.E2E_ANGLE}`] : [])] }, // WebGL without a graphics card
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
});
