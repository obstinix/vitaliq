import { defineConfig } from '@playwright/test';
import base from './playwright.config.js';

// The static showcase: built files, served under /vitaliq/ as GitHub Pages does.
export default defineConfig({
  ...base,
  testIgnore: undefined,
  testMatch: 'showcase.spec.js',
  use: { ...base.use, baseURL: 'http://127.0.0.1:8130/vitaliq/' },
  webServer: { command: 'node ../../tools/showcase/serve.mjs ../../build/showcase 8130', url: 'http://127.0.0.1:8130/vitaliq/', reuseExistingServer: false },
});
