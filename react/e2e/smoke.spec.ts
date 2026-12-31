import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const status = (page: Page) => page.getByRole('status').filter({ hasText: /member/ })
const dialog = (page: Page) => page.getByRole('dialog')
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const row = (page: Page, name: string) => page.getByRole('row').filter({ has: page.getByText(name, { exact: true }) })
const errors: string[] = []

test.beforeEach(async ({ page }) => {
  errors.length = 0
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => ['warning', 'error'].includes(message.type()) && errors.push(message.text()))
  await page.goto('/members')
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
})
test.afterEach(() => expect(errors).toEqual([]))

async function fill(page: Page, name: string, email: string) {
  await dialog(page).getByLabel('Name').fill(name)
  await dialog(page).getByLabel('Email').fill(email)
  await dialog(page).getByRole('button', { name: 'Save' }).click()
}

async function choose(page: Page, field: string, option: string) {
  await page.getByRole('combobox', { name: field, exact: true }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

test('adds a member', async ({ page }) => {
  await button(page, 'Add member').click()
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page).getByText('Enter a name.').first()).toBeVisible()
  await fill(page, 'Vera Quill', 'vera.quill@example.org')
  await expect(dialog(page)).toBeHidden()
  await expect(page.getByText('Added Vera Quill.').first()).toBeVisible()
  await expect(status(page)).toHaveText('21 members, page 1 of 3')
  await expect(row(page, 'Vera Quill')).toBeVisible()
})

test('edits a member and finds a coach on the server', async ({ page }) => {
  await button(page, 'Edit Uma Wren').click()
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Uma Wren')
  const coach = page.getByRole('combobox', { name: 'Coach' })
  await coach.click()
  // Two searches, the second before the first is answered: only the answer to the second one counts.
  await coach.pressSequentially('al')
  await coach.fill('finch')
  await expect(page.getByRole('option')).toHaveText(['Boris Finch'])
  await page.getByRole('option', { name: 'Boris Finch' }).click()
  await fill(page, 'Uma Wren-Holt', 'uma.wren@example.org')
  await expect(row(page, 'Uma Wren-Holt')).toContainText('Boris Finch')
})

test('deletes a member after a question', async ({ page }) => {
  await button(page, 'Delete Uma Wren').click()
  const question = page.getByRole('alertdialog')
  await expect(question.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await question.getByRole('button', { name: 'Cancel' }).click()
  await expect(button(page, 'Delete Uma Wren')).toBeFocused()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
  await button(page, 'Delete Uma Wren').click()
  await question.getByRole('button', { name: 'Delete' }).click()
  await expect(status(page)).toHaveText('19 members, page 1 of 3')
  await expect(row(page, 'Uma Wren')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Members' })).toBeFocused()
})

test('shows a refusal of the server at its field and keeps the text', async ({ page }) => {
  await button(page, 'Add member').click()
  await fill(page, 'Second Uma', 'uma.wren@example.org')
  await expect(dialog(page).getByText('This email address is already used by another member.').first()).toBeVisible()
  await expect(dialog(page).getByLabel('Email')).toHaveAttribute('aria-invalid', 'true')
  await expect(dialog(page).getByLabel('Email')).toBeFocused()
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Second Uma')
})

test('keeps the dialog and the text when saving fails', async ({ page }) => {
  await button(page, 'Add member').click()
  await fill(page, 'Fay Lure', 'fail@example.org')
  await expect(dialog(page).getByText('Saving failed. Your changes are still here.')).toBeVisible()
  await fill(page, 'Fay Lure', 'fay.lure@example.org')
  await expect(status(page)).toHaveText('21 members, page 1 of 3')
})

test('closes the dialog with one click on Cancel, also from an empty required field', async ({ page }) => {
  await button(page, 'Add member').click()
  await expect(dialog(page).getByLabel('Name')).toBeFocused()
  // A person holds the button for a moment, in which a message could appear and move it away.
  await dialog(page).getByRole('button', { name: 'Cancel' }).hover()
  await page.mouse.down()
  await page.waitForTimeout(150)
  await page.mouse.up()
  await expect(dialog(page)).toBeHidden()
})

test('keeps search, filter, order and page in the address', async ({ page }) => {
  await page.getByLabel('Search members').fill('birch')
  await page.getByLabel('Search members').press('Enter')
  await expect(status(page)).toHaveText('1 member')
  await expect(page).toHaveURL('/members?search=birch')
  await page.goBack()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
  await expect(page.getByLabel('Search members')).toHaveValue('')

  await choose(page, 'Group', 'Road')
  await expect(status(page)).toHaveText('7 members')
  await choose(page, 'Order', 'Name A to Z')
  await expect(page.getByRole('row').nth(1)).toContainText('Ada Fern')
  await page.reload()
  await expect(page).toHaveURL('/members?group=Road&sort=name')
  await expect(status(page)).toHaveText('7 members')
  await expect(page.getByRole('row').nth(1)).toContainText('Ada Fern')
})

test('goes to page 2, and to the last page when the address names one that is gone', async ({ page }) => {
  await page.getByRole('navigation', { name: /pagination/i }).getByRole('button', { name: '2', exact: true }).click()
  await expect(status(page)).toHaveText('20 members, page 2 of 3')
  await expect(row(page, 'Lasse Birch')).toBeVisible()
  await page.goto('/members?page=9')
  await expect(status(page)).toHaveText('20 members, page 3 of 3')
  await expect(page).toHaveURL('/members?page=3')
})

test('offers Retry after a failed load', async ({ page }) => {
  await page.goto('/members?fail=1')
  await expect(page.getByText('The members did not load.')).toBeVisible()
  await button(page, 'Retry').click()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
})

test('tells no match from no members', async ({ page }) => {
  await page.getByLabel('Search members').fill('zzz')
  await button(page, 'Search').click()
  await expect(page.getByText('No match')).toBeVisible()
  await button(page, 'Show all members').click()
  await expect(status(page)).toHaveText('20 members, page 1 of 3')
  await page.goto('/members?empty=1')
  await expect(page.getByText('No members yet')).toBeVisible()
})

test('does not move the page when the first load ends', async ({ page }) => {
  for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size)
    const height = () => page.getByRole('main').evaluate((main) => main.querySelector('[role=status]')!.nextElementSibling!.parentElement!.scrollHeight)
    await page.goto('/members')
    await expect(status(page)).toHaveText('Loading members…')
    const before = await height()
    await expect(status(page)).toHaveText('20 members, page 1 of 3')
    // The page numbers come below the list, and nothing stands under them.
    const numbers = (await page.getByRole('navigation', { name: /pagination/i }).boundingBox())!.height + 16
    expect(Math.abs((await height()) - numbers - before)).toBeLessThan(8)
  }
})

test('opens a group from the overview', async ({ page }) => {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Overview' }).click()
  await expect(page).toHaveTitle('Overview | Riverside Cycling Club')
  await page.getByRole('link', { name: 'Trail 7' }).click()
  await expect(status(page)).toHaveText('7 members')
  await expect(page).toHaveURL('/members?group=Trail')
})

test('has the theme before the application starts, and follows the system', async ({ page }) => {
  const theme = (value: string) => expect(page.locator('html')).toHaveAttribute('data-theme', value)
  await page.emulateMedia({ colorScheme: 'dark' })
  await theme('dark')
  await page.getByRole('radio', { name: 'Light' }).click()
  await theme('light')
  await page.getByRole('radio', { name: 'Dark' }).click()
  await page.emulateMedia({ colorScheme: 'light' })
  await theme('dark')
  // Without the scripts of the application only index.html can set the theme.
  await page.route('**/*.js', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }))
  await page.reload()
  await theme('dark')
  await expect(page.locator('body')).toHaveCSS('color-scheme', 'dark')
})

test('fits a phone of 390 px and opens the menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await expect(button(page, 'Edit Uma Wren')).toBeVisible()
  expect(await overflow()).toBe(0)
  await button(page, 'Add member').click()
  await expect(dialog(page)).toBeVisible()
  expect(await overflow()).toBe(0)
  await dialog(page).getByRole('button', { name: 'Cancel' }).click()
  await button(page, 'Open the menu').click()
  await dialog(page).getByRole('link', { name: 'Overview' }).click()
  await expect(dialog(page)).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
  expect(await overflow()).toBe(0)
})

test('adds a member with the keyboard only', async ({ page }) => {
  await button(page, 'Add member').focus()
  await page.keyboard.press('Enter')
  await expect(dialog(page).getByLabel('Name')).toBeFocused()
  await page.keyboard.type('Kai Keys')
  await page.keyboard.press('Tab')
  await page.keyboard.type('kai.keys@example.org')
  await page.keyboard.press('Enter')
  await expect(status(page)).toHaveText('21 members, page 1 of 3')
  await expect(button(page, 'Add member')).toBeFocused()
})

for (const theme of ['light', 'dark'] as const) {
  test(`has no axe violation in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    const scan = async (what: string) => {
      // Colours change with a transition; a scan in the middle of it reports colours that nobody sees.
      await page.waitForTimeout(800)
      expect((await new AxeBuilder({ page }).analyze()).violations, what).toEqual([])
    }
    await scan('list')
    await button(page, 'Add member').click()
    await dialog(page).getByRole('button', { name: 'Save' }).click()
    await scan('dialog with messages')
    await dialog(page).getByRole('button', { name: 'Cancel' }).click()
    await page.setViewportSize({ width: 390, height: 844 })
    await scan('cards')
    await button(page, 'Open the menu').click()
    await scan('menu')
    await dialog(page).getByRole('link', { name: 'Overview' }).click()
    await scan('overview')
  })
}
