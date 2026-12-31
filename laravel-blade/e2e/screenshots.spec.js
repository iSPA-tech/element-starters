import { test } from '@playwright/test'

// Writes the pictures of the README: `npm run screenshots`.
for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
  test(name, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/members')
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `docs/${name}.png` })
  })
}
