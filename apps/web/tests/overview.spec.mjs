import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const sizes = [
  [320, 720],
  [375, 812],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
]
async function loadOverview(page) {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible()
  await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__))
  await page.evaluate(() => document.fonts.ready)
}

for (const colorScheme of ['light', 'dark']) {
  test('Overview layout and contrast in ' + colorScheme, async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (e) => {
      if (e.type() === 'error' || /hydration/i.test(e.text())) errors.push(e.text())
    })
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await loadOverview(page)
    const summary = page.getByRole('region', { name: 'Verification summary' })
    const toggle = page.getByRole('button', { name: 'By Guardian' })
    const detail = page.getByRole('article')
    const list = page.getByRole('group', { name: /Latest failures/ })
    await expect(page.locator('html')).toHaveCSS(
      'color-scheme',
      colorScheme === 'dark' ? 'dark' : 'normal',
    )
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await expect(summary).toBeVisible()
      const a = await list.boundingBox(),
        b = await detail.boundingBox()
      if (width >= 768) expect(a.x + a.width).toBeLessThanOrEqual(b.x + 1)
      else expect(a.y + a.height).toBeLessThanOrEqual(b.y + 1)
      const issues = await page.evaluate(() => {
        const root = document.documentElement
        const controls = Array.from(document.querySelectorAll('main a,main button,main select'))
        return [
          Math.max(0, root.scrollWidth - root.clientWidth),
          ...controls
            .filter((el) => {
              const r = el.getBoundingClientRect()
              return (
                r.width &&
                (r.left < 0 || r.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1)
              )
            })
            .map((el) => el.outerHTML),
        ]
      })
      expect.soft(issues, 'width ' + width).toEqual([0])
      if (width === 320 || width === 1440) {
        await toggle.click()
        await expect(page.getByRole('table')).toBeVisible()
        const audit = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect.soft(audit.violations.map((v) => [v.id, v.nodes[0].failureSummary])).toEqual([])
        await toggle.click()
      }
      const before = await summary.boundingBox()
      const target = list.getByRole('button', { name: /Viewer can issue refunds/ })
      await target.press('Enter')
      await expect(detail).toContainText('Authenticated viewer received HTTP 201.')
      const after = await summary.boundingBox()
      for (const key of ['width', 'height', 'x']) expect(after[key]).toBeCloseTo(before[key], 2)
      await list.getByRole('button', { name: /Circular module/ }).click()
    }
    expect(errors).toEqual([])
  })
}
test('Pressing the last finding keeps the scroll area stable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await loadOverview(page)
  const queue = page.getByRole('group', { name: /Latest failures/ })
  const warning = queue.getByRole('button', { name: /Order event delivery/ })
  const geometry = () =>
    queue.evaluate((el) => [el.clientWidth, el.clientHeight, el.scrollHeight, el.scrollWidth])
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 650 })
    await warning.hover()
    const before = await geometry()
    await page.mouse.down()
    try {
      await warning.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
      expect(await geometry()).toEqual(before)
    } finally {
      await page.mouse.up()
    }
    await expect(warning).toHaveAttribute('aria-pressed', 'true')
    expect(await geometry()).toEqual(before)
    await queue.getByRole('button').first().click()
  }
})
test('Overview totals count only reported checks and separate history from current findings', async ({
  page,
}) => {
  await loadOverview(page)
  const summary = page.getByRole('region', { name: 'Verification summary' })
  const project = page.getByRole('combobox', { name: 'Project' })
  const findings = page.getByRole('group', { name: /Latest failures/ }).getByRole('button')
  await expect(page.getByText('305 reported checks across 38 runs')).toBeVisible()
  await expect(summary.getByRole('link')).toHaveText([
    '175 passed (57.4%)',
    '67 failed',
    '21 warnings',
    '21 skipped',
    '21 inconclusive',
  ])
  await expect(findings).toHaveCount(4)
  await project.selectOption({ label: 'Ledger API' })
  await expect(summary.getByRole('link').first()).toHaveText('99 passed (100.0%)')
  await expect(findings).toHaveCount(0)
  await project.selectOption({ label: 'Northwind Sandbox' })
  await expect(summary).toContainText('No checks reported yet.')
  await expect(summary).not.toContainText('%')
  await project.selectOption({ label: 'Atlas Commerce' })
  await expect(summary.getByRole('link')).toHaveText([
    '38 passed (33.9%)',
    '38 failed',
    '12 warnings',
    '12 skipped',
    '12 inconclusive',
  ])
  await page.getByRole('button', { name: 'By Guardian' }).click()
  await page.getByRole('link', { name: 'Security 13 failed' }).click()
  await expect(page.getByLabel('Guardians')).toHaveValue('Security')
  await expect(page.getByLabel('outcomes')).toHaveValue('FAIL')
  await expect(page.getByRole('combobox', { name: 'Project', exact: true })).toHaveValue('1')
})
test('Overview opens the selected rule and run at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await loadOverview(page)
  await page.getByRole('button', { name: /Order event delivery/ }).click()
  const link = page.getByRole('link', { name: 'Inspect evidence' })
  await expect(link).toBeInViewport()
  await link.click()
  await expect(page.getByRole('article')).toContainText('FLOW-8')
  await expect(page.getByRole('article')).toContainText('VR-1285')
})
