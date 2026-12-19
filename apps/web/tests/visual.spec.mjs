import { test, expect } from '@playwright/test'
const paths = [
  '/',
  '/projects',
  '/runs',
  '/runs/1285',
  '/runs/new',
  '/reports',
  '/knowledge',
  '/review',
  '/firstrun',
  '/settings',
]
async function capture(p, name) {
  await p.evaluate(() => document.fonts.ready)
  const options = { animations: 'disabled', caret: 'hide' }
  if (process.env.CANDIDATES)
    await p.screenshot({ ...options, path: '.cache/review/' + name + '.png' })
  else await expect(p).toHaveScreenshot(name + '.png', options)
}
for (const mode of ['Light', 'Dark'])
  for (const size of ['desktop', 'mobile']) {
    test(mode + ' ' + size, async ({ page: p }) => {
      await p.setViewportSize(
        size === 'desktop' ? { width: 1440, height: 900 } : { width: 390, height: 844 },
      )
      await p.emulateMedia({ colorScheme: mode.toLowerCase(), reducedMotion: 'reduce' })
      for (const path of paths) {
        await p.goto(path)
        await expect(p.getByRole('heading', { level: 1 })).toBeVisible()
        await capture(p, mode + '-' + size + '-' + (path.slice(1).replace('/', '-') || 'overview'))
      }
    })
  }
test('panels and controls', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto('/reports?run=1285')
  for (const rule of ['SEC-12', 'FLOW-8', 'UX-43']) {
    await p.getByRole('button', { name: new RegExp(rule) }).click()
    if (rule === 'FLOW-8') await p.getByText('Event delivery', { exact: true }).click()
    await capture(p, rule)
  }
  await p.getByLabel('Search findings').fill('nothing-found')
  await capture(p, 'empty')
  await p.goto('/runs/1279')
  await capture(p, 'error')
  await p.goto('/projects')
  await p.getByRole('button', { name: 'Toggle sidebar' }).click()
  await capture(p, 'folded')
  await p.getByRole('button', { name: 'Appearance' }).click()
  await capture(p, 'appearance')
  await p.keyboard.press('Escape')
  await p.getByRole('button', { name: 'Register project' }).click()
  await capture(p, 'dialog')
  await p.keyboard.press('Escape')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.getByRole('button', { name: 'Open navigation' }).click()
  await capture(p, 'drawer')
  await p.goto('/knowledge?project=4')
  await p.clock.install()
  await p.clock.pauseAt(new Date(Date.now() + 1000))
  await p.getByRole('button', { name: 'Reindex' }).click()
  await expect(p.getByLabel('Loading document')).toBeVisible()
  await capture(p, 'loading')
})
