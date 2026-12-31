import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { execSync } from 'node:child_process'

const status = (page) => page.getByRole('status').filter({ hasText: 'members, page' })
const dialog = (page) => page.getByRole('dialog')
const rowButton = (page, name) => page.getByRole('button', { name, exact: true })
const errors = []

test.beforeEach(async ({ page }) => {
  // Each test starts from the seeded members.
  execSync('php artisan migrate:fresh --seed --force', { env: { ...process.env, DB_DATABASE: `${process.cwd()}/database/e2e.sqlite` } })
  errors.length = 0
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'warning' && errors.push(message.text()))
  await page.goto('/')
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
})
test.afterEach(() => expect(errors).toEqual([]))

async function fill(page, name, email) {
  await dialog(page).getByLabel('Name').fill(name)
  await dialog(page).getByLabel('Email').fill(email)
  await dialog(page).getByRole('button', { name: 'Save' }).click()
}

test('adds a member', async ({ page }) => {
  await page.getByRole('button', { name: 'Add member' }).click()
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page).getByText('Enter a name.').first()).toBeVisible()
  await fill(page, 'Vera Quill', 'vera.quill@example.org')
  await expect(dialog(page)).toBeHidden()
  await expect(status(page)).toHaveText('21 members, page 1 of 3')
  await expect(page.getByRole('cell', { name: 'Vera Quill', exact: true })).toBeVisible()
})

test('edits a member', async ({ page }) => {
  await rowButton(page, 'Edit Uma Wren').click()
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Uma Wren')
  await fill(page, 'Uma Wren-Holt', 'uma.wren@example.org')
  await expect(page.getByRole('cell', { name: 'Uma Wren-Holt', exact: true })).toBeVisible()
})

test('deletes a member after a question', async ({ page }) => {
  await rowButton(page, 'Delete Uma Wren').click()
  const question = page.getByRole('alertdialog')
  await expect(question.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await question.getByRole('button', { name: 'Cancel' }).click()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
  await rowButton(page, 'Delete Uma Wren').click()
  await question.getByRole('button', { name: 'Delete' }).click()
  await expect(status(page)).toHaveText('19 members, page 1 of 3')
  await expect(page.getByRole('cell', { name: 'Uma Wren', exact: true })).toBeHidden()
})

test('shows a refusal of the server at its field and keeps the text', async ({ page }) => {
  await page.getByRole('button', { name: 'Add member' }).click()
  await fill(page, 'Second Uma', 'uma.wren@example.org')
  await expect(dialog(page).getByText('This email address is already used by another member.').first()).toBeVisible()
  await expect(dialog(page).getByLabel('Email')).toHaveAttribute('aria-invalid', 'true')
  await expect(dialog(page).getByLabel('Email')).toBeFocused()
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Second Uma')
})

test('searches', async ({ page }) => {
  await page.getByLabel('Search members').fill('birch')
  await page.getByLabel('Search members').press('Enter')
  await expect(status(page)).toHaveText('1 members, page 1 of 1')
  await expect(page.getByRole('cell', { name: 'Lasse Birch', exact: true })).toBeVisible()
})

test('goes to page 2', async ({ page }) => {
  await page.getByRole('navigation', { name: /pagination/i }).getByRole('link', { name: '2' }).click()
  await expect(status(page)).toHaveText('20 members, page 2 of 3')
  await expect(page.getByRole('cell', { name: 'Lasse Birch', exact: true })).toBeVisible()
})

test('offers Retry after a failed load', async ({ page }) => {
  await page.goto('/members?fail=1')
  await expect(page.getByText('The members did not load.')).toBeVisible()
  await page.getByRole('link', { name: 'Retry' }).click()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
})

test('says when nothing matches', async ({ page }) => {
  await page.getByLabel('Search members').fill('zzz')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.getByText('No member matches “zzz”.')).toBeVisible()
  await page.getByRole('link', { name: 'Clear search' }).click()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
})

test('keeps the dark theme after a reload', async ({ page }) => {
  await page.getByRole('banner').getByRole('button').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('fits 360 px without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await expect(rowButton(page, 'Edit Uma Wren')).toBeVisible()
  expect(await overflow()).toBe(0)
  await page.getByRole('button', { name: 'Add member' }).click()
  await expect(dialog(page)).toBeVisible()
  expect(await overflow()).toBe(0)
})

test('adds a member with the keyboard only', async ({ page }) => {
  await page.getByRole('button', { name: 'Add member' }).focus()
  await page.keyboard.press('Enter')
  await expect(dialog(page).getByLabel('Name')).toBeFocused()
  await page.keyboard.type('Kai Keys')
  await page.keyboard.press('Tab')
  await page.keyboard.type('kai.keys@example.org')
  await page.keyboard.press('Enter')
  await expect(status(page)).toHaveText('21 members, page 1 of 3')
  // A save loads the page again, so the focus is on the heading and not on the button.
  await expect(page.getByRole('heading', { name: 'Members' })).toBeFocused()
})

test('has no axe violation in light and dark, list and dialog', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('banner').getByRole('button').click()
    // Colours change with a transition; a scan in the middle of it reports colours that nobody sees.
    await page.waitForTimeout(800)
    expect((await new AxeBuilder({ page }).analyze()).violations, `${theme} list`).toEqual([])
    await page.getByRole('button', { name: 'Add member' }).click()
    await page.waitForTimeout(800)
    expect((await new AxeBuilder({ page }).analyze()).violations, `${theme} dialog`).toEqual([])
    await dialog(page).getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog(page)).toBeHidden()
  }
})
