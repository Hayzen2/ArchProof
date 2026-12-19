import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const link = (p, name) => p.getByRole('link', { name, exact: true })
async function open(p, path = '/runs') {
  await p.goto(path)
  await expect(p.getByRole('heading', { level: 1, name: 'Verification runs' })).toBeVisible()
  await p.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__))
}
const table = (p) => p.getByRole('table')
const runIds = async (p) =>
  (await table(p).locator('tbody tr td:first-child code').allTextContents()).map((t) => t.trim())

test('desktop table shows lifecycle, outcome and progress as separate columns', async ({
  page: p,
}) => {
  await open(p)
  const headers = await table(p).getByRole('columnheader').allTextContents()
  expect(headers.map((h) => h.trim())).toEqual([
    'Run',
    'Project',
    'Guardians',
    'Status',
    'Result',
    'Started · UTC',
    'Duration',
    'Actions',
  ])
  const running = table(p)
    .getByRole('row')
    .filter({ has: link(p, 'VR-1286') })
  await expect(running.getByRole('cell').nth(3).locator('.mark').first()).toHaveText('Running')
  await expect(
    running.getByRole('progressbar', { name: 'VR-1286 check progress' }),
  ).toHaveAttribute('value', '4')
  await expect(running).toContainText('4 / 9 checks')
  const completed = table(p)
    .getByRole('row')
    .filter({ has: link(p, 'VR-1285') })
  await expect(completed.getByRole('cell').nth(3).locator('.mark').first()).toHaveText('Completed')
  await expect(completed.getByRole('cell').nth(4)).toContainText('3 failed')
  const queued = table(p)
    .getByRole('row')
    .filter({ has: link(p, 'VR-1283') })
  await expect(queued.getByRole('cell').nth(4)).toHaveText('Not started')
})

test('filter popover, chips, URL state and clearing', async ({ page: p }) => {
  await open(p)
  await expect(p.getByRole('group', { name: 'Applied filters' })).toHaveCount(0)
  const filters = p.getByRole('button', { name: /^Filters/ })
  await filters.click()
  const panel = p.getByRole('dialog', { name: 'Run filters' })
  await expect(panel).toBeVisible()
  await panel.getByRole('checkbox', { name: 'Completed' }).check()
  await panel.getByRole('checkbox', { name: 'FAIL', exact: true }).check()
  await expect(panel).toContainText(/\d+ runs/)
  await p.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(filters).toHaveAccessibleName('Filters, 2 applied')
  await expect(p).toHaveURL(/lifecycle=Completed/)
  await expect(p).toHaveURL(/outcome=FAIL/)
  const chips = p.getByRole('group', { name: 'Applied filters' })
  await expect(chips.getByRole('button', { name: /^Remove filter/ })).toHaveCount(2)
  for (const row of await table(p).locator('tbody tr').all()) {
    await expect(row.getByRole('cell').nth(3).locator('.mark').first()).toHaveText('Completed')
    await expect(row.getByRole('cell').nth(4)).toContainText('failed')
  }
  // State survives a round trip to a run.
  const first = (await runIds(p))[0]
  await link(p, first).click()
  await expect(p).toHaveURL(new RegExp('/runs/' + first.slice(3)))
  await p.goBack()
  await expect(chips.getByRole('button', { name: /^Remove filter/ })).toHaveCount(2)
  // Removing a chip keeps focus in the chip row.
  await chips.getByRole('button', { name: 'Remove filter Outcome: FAIL' }).click()
  await expect(
    chips.getByRole('button', { name: 'Remove filter Lifecycle: Completed' }),
  ).toBeFocused()
  await p.keyboard.press('Enter')
  await expect(chips).toHaveCount(0)
  await expect(filters).toBeFocused()
  await expect(p).toHaveURL(/\/runs$/)
})

test('search, project selector and empty state', async ({ page: p }) => {
  await open(p)
  await p.getByLabel('Project filter').selectOption('Ledger API')
  for (const row of await table(p).locator('tbody tr').all())
    await expect(row.getByRole('cell').nth(1)).toHaveText('Ledger API')
  await p.getByLabel('Search runs').fill('no-such-run')
  await expect(p.getByText('No runs match these filters.')).toBeVisible()
  await expect(p.getByText('0 results')).toBeVisible()
  await p.getByRole('button', { name: 'Clear search and filters' }).click()
  await expect(p.getByLabel('Search runs')).toHaveValue('')
  await expect(p.getByLabel('Project filter')).toHaveValue('')
  await expect(table(p).locator('tbody tr')).toHaveCount(10)
})

test('sorting from the control and the column headers', async ({ page: p }) => {
  await open(p)
  expect((await runIds(p))[0]).toBe('VR-1286')
  const started = table(p).getByRole('columnheader', { name: /Started/ })
  await expect(started).toHaveAttribute('aria-sort', 'descending')
  await started.getByRole('button').click()
  await expect(started).toHaveAttribute('aria-sort', 'ascending')
  await expect(p.getByLabel('Sort runs')).toHaveValue('Oldest')
  expect((await runIds(p))[0]).toBe('VR-1249')
  await p.getByLabel('Sort runs').selectOption('Longest')
  const duration = table(p).getByRole('columnheader', { name: /Duration/ })
  await expect(duration).toHaveAttribute('aria-sort', 'descending')
  await expect(started).toHaveAttribute('aria-sort', 'none')
  expect((await runIds(p))[0]).toBe('VR-1249')
  await duration.getByRole('button').click()
  await expect(p.getByLabel('Sort runs')).toHaveValue('Shortest')
  expect((await runIds(p))[0]).toBe('VR-1283')
  await p.getByRole('button', { name: 'Next page' }).click()
  await expect(p.getByText(/Page 2 of 4/)).toBeVisible()
  await expect(p).toHaveURL(/sort=Shortest/)
  await expect(p).toHaveURL(/page=2/)
})

test('row navigation, actions menu and keyboard', async ({ page: p }) => {
  await open(p)
  await table(p)
    .getByRole('row')
    .filter({ has: link(p, 'VR-1284') })
    .getByRole('cell')
    .nth(1)
    .click()
  await expect(p).toHaveURL(/\/runs\/1284$/)
  await p.goBack()
  const trigger = p.getByRole('button', { name: 'Actions for VR-1286' })
  await trigger.focus()
  await p.keyboard.press('Enter')
  const menu = p.getByRole('menu', { name: 'VR-1286' })
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('menuitem', { name: 'Open run' })).toBeFocused()
  await p.keyboard.press('ArrowDown')
  await expect(menu.getByRole('menuitem', { name: 'View findings' })).toBeFocused()
  await p.keyboard.press('End')
  await expect(menu.getByRole('menuitem', { name: 'Cancel run' })).toBeFocused()
  await p.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await menu.getByRole('menuitem', { name: 'Cancel run' }).click()
  const row = table(p)
    .getByRole('row')
    .filter({ has: link(p, 'VR-1286') })
  await expect(row.getByRole('cell').nth(3).locator('.mark').first()).toHaveText('Cancelled')
  await p.getByRole('button', { name: 'Actions for VR-1285' }).click()
  await p
    .getByRole('menu', { name: 'VR-1285' })
    .getByRole('menuitem', { name: 'View findings' })
    .click()
  await expect(p).toHaveURL(/\/reports\?run=1285/)
})

test('accessible tooltips for Guardians and precise timestamps', async ({ page: p }) => {
  await open(p)
  const row = table(p)
    .getByRole('row')
    .filter({ has: link(p, 'VR-1285') })
  const guards = row.getByRole('img', {
    name: 'Guardians: Architecture, Security, Flow, Experience',
  })
  await guards.focus()
  await expect(row.locator('.tip').filter({ hasText: 'Architecture · Security' })).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(row.locator('.tip').filter({ hasText: 'Architecture · Security' })).toBeHidden()
  const time = row.locator('time')
  await time.focus()
  await expect(time).toHaveAccessibleDescription(/2026-12-15 09:59:00 UTC/)
  await expect(row.getByRole('tooltip').filter({ hasText: '09:59:00 UTC' })).toBeVisible()
  await time.blur()
  await row.locator('.guards .tipwrap').nth(1).hover()
  await expect(row.getByText('Security', { exact: true })).toBeVisible()
})

test('responsive: columns merge, then a labelled list replaces the table', async ({ page: p }) => {
  await open(p)
  const project = table(p).getByRole('columnheader', { name: 'Project' })
  await expect(project).toBeVisible()
  await p.setViewportSize({ width: 1180, height: 800 })
  await expect(project).toBeHidden()
  await expect(table(p).getByRole('columnheader', { name: 'Guardians' })).toBeVisible()
  await p.setViewportSize({ width: 768, height: 1024 })
  await expect(table(p).getByRole('columnheader', { name: 'Guardians' })).toBeHidden()
  await expect(table(p).getByRole('columnheader', { name: 'Result' })).toBeHidden()
  await expect(
    table(p)
      .getByRole('row')
      .filter({ has: link(p, 'VR-1285') })
      .getByText('3 failed')
      .filter({ visible: true }),
  ).toBeVisible()
  await p.setViewportSize({ width: 390, height: 844 })
  await expect(table(p)).toBeHidden()
  const list = p.getByRole('list', { name: 'Verification runs' })
  await expect(list).toBeVisible()
  const item = list.getByRole('listitem').first()
  for (const label of ['Status', 'Duration', 'Result', 'Started', 'Guardians'])
    await expect(item.getByRole('term').filter({ hasText: label })).toBeVisible()
  const overflow = await p.evaluate(() =>
    Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
  )
  expect(overflow).toBe(0)
  await link(p, 'VR-1285').click()
  await expect(p).toHaveURL(/\/runs\/1285$/)
})

test('layout stays stable while filtering and paging', async ({ page: p }) => {
  await open(p)
  const box = () => p.getByRole('search', { name: 'Filter runs' }).boundingBox()
  const before = await box()
  const widths = () =>
    table(p)
      .getByRole('columnheader')
      .evaluateAll((h) => h.map((e) => Math.round(e.getBoundingClientRect().width)))
  const cols = await widths()
  await p.getByRole('button', { name: 'Next page' }).click()
  expect(await widths()).toEqual(cols)
  await p.getByLabel('Project filter').selectOption('Meridian Portal')
  expect(await widths()).toEqual(cols)
  expect(await box()).toEqual(before)
})

for (const theme of ['Light', 'Dark'])
  test(theme + ' theme has no axe violations, open and closed', async ({ page: p, context }) => {
    const url = test.info().project.use.baseURL
    await context.addCookies([{ name: 'ap-theme', value: theme, url }])
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await open(p)
    expect((await new AxeBuilder({ page: p }).analyze()).violations).toEqual([])
    await p.getByRole('button', { name: /^Filters/ }).click()
    expect((await new AxeBuilder({ page: p }).analyze()).violations).toEqual([])
  })
