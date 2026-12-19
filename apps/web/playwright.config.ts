import { defineConfig } from '@playwright/test'
const dev = process.env.DEV_TEST === '1'
export default defineConfig({
  testDir: 'tests',
  timeout: 90000,
  expect: { timeout: 10000 },
  workers: 1,
  use: {
    baseURL: dev ? 'http://localhost:3000' : process.env.TEST_URL || 'http://127.0.0.1:4317',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1440, height: 900 },
  },
  webServer:
    dev || process.env.EXTERNAL_SERVER
      ? undefined
      : {
          command: 'node .output/server/index.mjs',
          env: { PORT: '4317', HOST: '127.0.0.1' },
          url: process.env.TEST_URL || 'http://127.0.0.1:4317',
          timeout: 60000,
        },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' }, testIgnore: /visual/ },
    { name: 'webkit', use: { browserName: 'webkit' }, testIgnore: /visual/ },
  ],
})
