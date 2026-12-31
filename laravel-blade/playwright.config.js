import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PORT ?? 4473)
const url = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './e2e',
  // One database for all tests, so one at a time.
  workers: 1,
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Needs `composer setup` first. The tests have their own database and leave yours alone.
  webServer: {
    command: `php -r "touch('database/e2e.sqlite');" && php artisan migrate:fresh --seed --force && php artisan serve --no-reload --port=${port}`,
    env: { DB_DATABASE: `${process.cwd()}/database/e2e.sqlite`, APP_ENV: 'local' },
    url: `${url}/members`,
    reuseExistingServer: false,
  },
})
