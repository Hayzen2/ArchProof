import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const paths = [
  '/',
  '/projects',
  '/projects/4',
  '/runs',
  '/runs/new',
  '/runs/1285',
  '/reports',
  '/knowledge',
  '/review',
  '/firstrun',
  '/settings',
]
const button = (p, name) => p.getByRole('button', { name, exact: true })
const link = (p, name) => p.getByRole('link', { name, exact: true })
async function open(p, path) {
  await p.goto(path)
  await expect(p.getByRole('heading', { level: 1 })).toBeVisible()
  await p.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__))
}
test('routes, hydration and responsive layouts', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /hydration/i.test(m.text())) errors.push(m.text())
  })
  for (const path of paths) {
    await open(page, path)
    for (const [width, height] of [
      [320, 720],
      [375, 812],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height })
      const issues = await page.evaluate(() => {
        const root = document.documentElement
        return [
          Math.max(0, root.scrollWidth - root.clientWidth),
          ...Array.from(
            document.querySelectorAll('main button, main input, main select, header button'),
          )
            .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
            .map((e) => e.outerHTML),
        ]
      })
      expect.soft(issues, path + ' at ' + width).toEqual([0])
    }
  }
  expect(errors).toEqual([])
})
test('navigation, rapid toggles, drawer focus and reduced motion', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await open(p, '/')
  await expect(link(p, 'Overview').first()).toHaveAttribute('aria-current', 'page')
  for (let i = 0; i < 3; i++) await button(p, 'Toggle sidebar').click()
  await p.reload()
  await expect(button(p, 'Toggle sidebar')).toHaveAttribute('aria-expanded', 'false')
  await p.setViewportSize({ width: 320, height: 720 })
  const trigger = button(p, 'Open navigation')
  await trigger.focus()
  await p.keyboard.press('Enter')
  const dialog = p.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await p.keyboard.press('Shift+Tab')
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBeTruthy()
  await p.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await dialog.getByRole('link', { name: 'Settings' }).click()
  await expect(p).toHaveURL(/settings/)
  await expect(dialog).toBeHidden()
})
test('register, validate, edit and remove', async ({ page: p }) => {
  await open(p, '/projects')
  await button(p, 'Register project').click()
  await button(p, 'Save project').click()
  await expect(p.getByRole('alert')).toBeVisible()
  await p.getByLabel('Project name').fill('Sample')
  await p.getByLabel('Local codebase path').fill('/work/sample')
  await button(p, 'Save project').click()
  await p.getByRole('link', { name: /Sample/ }).click()
  await button(p, 'Edit project').click()
  await p.getByLabel('Project name').fill('Updated')
  await button(p, 'Save project').click()
  await expect(p.getByRole('heading', { name: 'Updated' })).toBeVisible()
  await button(p, 'Remove project').click()
  await button(p, 'Confirm removal').click()
  await expect(p).toHaveURL(/projects$/)
  await expect(p.getByText('Updated')).toHaveCount(0)
})
test('execution, cancellation, rerun and stable controls', async ({ page: p }) => {
  await open(p, '/runs/new')
  for (const g of ['Security', 'Flow', 'Experience']) await p.getByLabel(g + ' Guardian').uncheck()
  await button(p, 'Review execution').click()
  await button(p, 'Start simulated run').click()
  await expect(p).toHaveURL(/1287/)
  await button(p, 'Cancel').click()
  await expect(p.getByText('Cancelled', { exact: true })).toBeVisible()
  await button(p, 'Rerun').click()
  await expect(p).toHaveURL(/1288/)
  await button(p, 'Logs').click()
  const before = await button(p, 'Logs').boundingBox()
  await expect(p.locator('pre')).toContainText('ARCH-21')
  expect(await button(p, 'Logs').boundingBox()).toEqual(before)
  await expect(p.locator('pre')).toContainText('Completed')
  await expect(p.locator('pre')).toContainText('FAIL')
})
test('history search, sorting and pagination', async ({ page: p }) => {
  await open(p, '/runs')
  await button(p, 'Next page').click()
  await expect(p.getByText(/Page 2 of/)).toBeVisible()
  await p.getByLabel('Sort runs').selectOption('Oldest')
  await expect(link(p, 'VR-1249')).toBeVisible()
  await p.getByRole('button', { name: 'Filters' }).click()
  await p.getByRole('checkbox', { name: 'Completed' }).check()
  await p.keyboard.press('Escape')
  await p.getByLabel('Search runs').fill('1285')
  await link(p, 'VR-1285').click()
  await button(p, 'Configuration').click()
  await expect(p.locator('pre')).toContainText('snap-1285')
})
test('technical evidence and export', async ({ page: p }) => {
  await open(p, '/reports?run=1285')
  await button(p, 'Dependency').click()
  await expect(p.getByText(/creating a cycle/)).toBeVisible()
  await p.getByRole('button', { name: /SEC-12/ }).click()
  await expect(p.getByRole('table')).toContainText('201 allowed')
  await p.getByRole('button', { name: /FLOW-8/ }).click()
  await p.getByText('Event delivery', { exact: true }).click()
  await expect(p.getByText(/2400 ms/)).toBeVisible()
  await p.getByRole('button', { name: /UX-43/ }).click()
  await p.getByLabel('Viewport').selectOption('1280')
  await p.getByRole('slider').press('ArrowRight')
  await expect(p.getByRole('slider')).toHaveValue('51')
  const download = p.waitForEvent('download')
  await button(p, 'Export JSON').click()
  expect((await download).suggestedFilename()).toBe('archproof-report.json')
})
test('documents, investigation cancellation and references', async ({ page: p }) => {
  await open(p, '/knowledge')
  await button(p, 'Reindex').click()
  await expect(p.getByText('Document index updated')).toBeVisible()
  await p.getByLabel('Search documents').fill('refund')
  await expect(p.getByRole('heading', { name: 'Refund access specification' })).toBeVisible()
  await link(p, 'AI review').click()
  await button(p, 'Investigate').click()
  await button(p, 'Cancel investigation').click()
  await expect(p.getByText(/Cancelled/)).toBeVisible()
  await button(p, 'Investigate').click()
  await expect(p.getByText('Recommendation')).toBeVisible()
  await p.getByRole('link', { name: /ADR 14/ }).click()
  await expect(p).toHaveURL(/knowledge/)
})
test('journey outcomes and inspection', async ({ page: p }) => {
  await open(p, '/firstrun')
  await p.getByLabel('Test account').selectOption('Restricted viewer')
  await button(p, 'Start journey').click()
  await expect(p.getByText('BLOCKED', { exact: true })).toBeVisible()
  await p.getByRole('button', { name: /1. Open workspace/ }).click()
  await button(p, 'Enlarge screenshot').click()
  await expect(
    p.getByRole('dialog').getByRole('img', { name: 'Empty workspace loaded.' }),
  ).toHaveAttribute('src', '/step-0.png')
})
test('preferences and appearance persist', async ({ page: p }) => {
  await open(p, '/settings')
  await button(p, 'Appearance').click()
  await button(p, 'Dark').click()
  await p.getByLabel('Enable AI').uncheck()
  await button(p, 'Save settings').click()
  await expect(p.getByText('Settings saved')).toBeVisible()
  await p.reload()
  await expect(p.locator('html')).toHaveAttribute('data-theme', 'Dark')
  await expect(p.getByLabel('Enable AI')).not.toBeChecked()
  await link(p, 'AI review').click()
  await expect(p.getByText(/AI disabled/)).toBeVisible()
})
test('axe primary routes and project dialog', async ({ page: p }) => {
  test.setTimeout(180000)
  for (const path of paths) {
    await open(p, path)
    if (path === '/projects') await button(p, 'Register project').click()
    const report = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect
      .soft(
        report.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
        path,
      )
      .toEqual([])
  }
})
test('dark contrast, keyboard evidence and interrupted drawer transitions', async ({ page: p }) => {
  await p.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' })
  await open(p, '/reports?run=1285')
  const matrix = p.getByRole('button', { name: /SEC-12/ })
  await matrix.focus()
  await p.keyboard.press('Enter')
  await expect(p.getByRole('table')).toBeVisible()
  const report = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(report.violations.map((v) => [v.id, v.nodes[0].failureSummary])).toEqual([])
  await p.setViewportSize({ width: 320, height: 720 })
  const trigger = button(p, 'Open navigation')
  const box = await trigger.boundingBox()
  for (let i = 0; i < 3; i++) {
    await trigger.press('Enter')
    const drawer = p.getByRole('dialog')
    await expect(drawer).toBeVisible()
    expect((await drawer.boundingBox()).width).toBeLessThanOrEqual(320)
    await p.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    expect(await trigger.boundingBox()).toEqual(box)
  }
})
test('index errors, cancellation on project change and provider outage', async ({ page: p }) => {
  await open(p, '/projects/1')
  await button(p, 'Edit project').click()
  await p.getByLabel('Documentation path').fill('missing')
  await button(p, 'Save project').click()
  await expect(p.getByRole('dialog')).toBeHidden()
  await link(p, 'Knowledge base').click()
  await button(p, 'Reindex').click()
  await expect(p.getByRole('alert')).toContainText('No readable documents')
  const project = p.getByRole('combobox', { name: 'Project', exact: true })
  await project.selectOption({ label: 'Northwind Sandbox' })
  await button(p, 'Reindex').click()
  await expect(p.getByText(/Indexing ·/)).toBeVisible()
  await project.selectOption({ label: 'Ledger API' })
  await expect(button(p, 'Reindex')).toBeDisabled()
  await expect(p.getByText(/AI disabled/)).toBeVisible()
  await link(p, 'Settings').click()
  await p.getByLabel('LLM provider').selectOption('Unavailable')
  await button(p, 'Save settings').click()
  await link(p, 'AI review').click()
  await expect(p.getByText(/Model provider unavailable/)).toBeVisible()
  await expect(button(p, 'Investigate')).toBeDisabled()
})
