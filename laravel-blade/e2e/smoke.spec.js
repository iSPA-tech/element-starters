import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { execSync } from 'node:child_process'
import { env } from './environment.js'

const status = (page) => page.getByRole('status').filter({ hasText: /members?, page/ })
const dialog = (page) => page.getByRole('dialog')
const rowButton = (page, name) => page.getByRole('button', { name, exact: true })
const errors = []

test.beforeEach(async ({ page }) => {
  // Each test starts from the seeded members.
  execSync('php artisan migrate:fresh --seed --force', { env: { ...process.env, ...env } })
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
  await expect(status(page)).toHaveText('1 member, page 1 of 1')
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
  await expect(page.getByText('No member fits this search.')).toBeVisible()
  await page.getByRole('link', { name: 'Clear search' }).click()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
})

test('keeps the dark theme after a reload', async ({ page }) => {
  await page.getByRole('banner').getByRole('button').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('fits 390 px without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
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

test('filters by group and keeps the search and the group on the next page', async ({ page }) => {
  await page.getByLabel('Group', { exact: true }).first().selectOption('Road')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(status(page)).toHaveText('7 members, page 1 of 1')
  await page.getByRole('link', { name: 'Clear' }).click()
  await page.getByLabel('Search members').fill('example')
  await page.getByLabel('Search members').press('Enter')
  await page.getByRole('navigation', { name: /pagination/i }).getByRole('link', { name: '2' }).click()
  await expect(status(page)).toHaveText('20 members, page 2 of 3')
  await expect(page.getByLabel('Search members')).toHaveValue('example')
})

test('sends a form once when Save is pressed twice', async ({ page }) => {
  let sent = 0
  await page.route('**/members', async (route) => {
    if (route.request().method() === 'POST') {
      sent++
      await new Promise((done) => setTimeout(done, 300))
    }
    await route.continue()
  })
  await page.getByRole('button', { name: 'Add member' }).click()
  await dialog(page).getByLabel('Name').fill('Vera Quill')
  await dialog(page).getByLabel('Email').fill('vera.quill@example.org')
  await dialog(page).getByRole('button', { name: 'Save' }).dblclick()
  await expect(status(page)).toHaveText('21 members, page 1 of 3')
  expect(sent).toBe(1)
})

test('a refused edit marks only its own dialog, and Cancel drops it', async ({ page }) => {
  await rowButton(page, 'Edit Uma Wren').click()
  await fill(page, 'Typed name', 'ada.fern@example.org')
  await expect(dialog(page).getByText('This email address is already used by another member.')).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog(page)).toBeHidden()
  await rowButton(page, 'Edit Uma Wren').click()
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Uma Wren')
  await expect(dialog(page).getByText('already used')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await rowButton(page, 'Edit Tilde Ash').click()
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Tilde Ash')
})

test('saves a group without leaving the page and shows a 422 at its field', async ({ page }) => {
  await page.getByRole('link', { name: 'Groups' }).click()
  const field = page.getByRole('listitem').filter({ hasText: 'Road' }).getByLabel('Meeting point')
  await field.fill('')
  // The browser reports the status 422 in the console as an error, not as a warning.
  await rowButton(page, 'Save Road').click()
  await expect(page.getByText('Enter a meeting point.')).toHaveCount(1)
  await expect(field).toBeFocused()
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await field.fill('Harbour')
  await field.press('Enter')
  await expect(page.getByRole('region').getByText('Saved Road.')).toBeVisible()
  await expect(page.getByText('Enter a meeting point.')).toHaveCount(0)
  await page.reload()
  await expect(field).toHaveValue('Harbour')
})

test('opens the menu on a phone with the keyboard and goes to another page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const button = page.getByRole('button', { name: 'Open menu' })
  await button.press('Enter')
  await expect(dialog(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toBeHidden()
  await expect(button).toBeFocused()
  await button.press('Enter')
  await dialog(page).getByRole('link', { name: 'Groups' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Groups', level: 1 })).toBeVisible()
})

test('shows the page for an unknown address in the look of the app', async ({ page }) => {
  await page.goto('/nowhere')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to the members' }).click()
  await expect(status(page)).toBeVisible()
})

for (const theme of ['light', 'dark']) {
  for (const width of [390, 1280]) {
    test(`has no axe violation: ${theme}, ${width} px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme })
      await page.setViewportSize({ width, height: 844 })
      const scan = async (name) => {
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        // Colours change with a transition; a scan in the middle of it reports colours that nobody sees.
        await page.waitForTimeout(300)
        expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0)
      }
      for (const path of ['/members', '/members?q=zzz', '/members?fail=1', '/groups', '/nowhere']) {
        await page.goto(path)
        await scan(path)
      }
      await page.goto('/members')
      await page.getByRole('button', { name: 'Add member' }).click()
      await scan('dialog')
      await dialog(page).getByRole('button', { name: 'Save' }).click()
      await expect(dialog(page).getByText('Enter a name.')).toBeVisible()
      await scan('refused dialog')
      await dialog(page).getByRole('button', { name: 'Cancel' }).click()
      await expect(dialog(page)).toBeHidden()
      await rowButton(page, 'Delete Uma Wren').click()
      await scan('question')
      await page.keyboard.press('Escape')
      if (width === 390) {
        await page.getByRole('button', { name: 'Open menu' }).click()
        await scan('menu')
      }
    })
  }
}
