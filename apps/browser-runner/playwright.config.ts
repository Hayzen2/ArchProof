import { defineConfig } from '@playwright/test'

// Runner configuration only. No browser tests are present yet.
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env.TARGET_BASE_URL ?? 'http://localhost:3001',
  },
})
