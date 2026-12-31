import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PORT ?? 4472)

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  use: { baseURL: `http://localhost:${port}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Runs against the built application: `npm run build` first.
  webServer: { command: `npx vite preview --port ${port} --strictPort`, url: `http://localhost:${port}`, reuseExistingServer: false },
})
