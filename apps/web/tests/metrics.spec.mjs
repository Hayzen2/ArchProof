import { test, expect } from '@playwright/test'
test('cold paint, theme, filters, navigation, live execution and stable chrome', async ({
  page: p,
}) => {
  await p
    .context()
    .addCookies([{ name: 'ap-theme', value: 'Dark', url: test.info().project.use.baseURL }])
  await p.addInitScript(() => {
    const types = PerformanceObserver.supportedEntryTypes
    const sample = (window.sample = {
      cls: types.includes('layout-shift') ? 0 : null,
      lcp: null,
      interaction: null,
      frames: 0,
      unexpected: 0,
    })
    for (const type of ['layout-shift', 'largest-contentful-paint', 'event']) {
      if (types.includes(type))
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (type === 'layout-shift' && !entry.hadRecentInput) sample.cls += entry.value
            if (type === 'largest-contentful-paint') sample.lcp = entry.startTime
            if (type === 'event' && entry.interactionId)
              sample.interaction = Math.max(sample.interaction ?? 0, entry.duration)
          }
        }).observe({ type, buffered: true, durationThreshold: 16 })
    }
    function frame() {
      if (document.querySelector('main h1')) {
        sample.frames++
        if (
          document.documentElement.dataset.theme !== 'Dark' ||
          getComputedStyle(document.documentElement).backgroundColor !== 'rgb(20, 24, 29)'
        )
          sample.unexpected++
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  await p.route(/woff2$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 250))
    await route.continue()
  })
  await p.goto('/')
  await p.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__))
  await p.evaluate(() => document.fonts.ready)
  const header = p.getByRole('banner')
  const before = await header.boundingBox()
  for (const title of ['Projects', 'Verification runs', 'Reports', 'Knowledge base']) {
    await p.getByRole('navigation').getByRole('link', { name: title, exact: true }).click()
    await expect(p.getByRole('heading', { name: title, exact: true })).toBeVisible()
    if (title === 'Projects') {
      await p.getByRole('button', { name: 'Register project' }).click()
      await p.keyboard.press('Escape')
    }
    if (title === 'Verification runs') {
      await p.getByRole('button', { name: 'Filters' }).click()
      await p.getByRole('checkbox', { name: 'Completed' }).check()
      await p.keyboard.press('Escape')
      await p.getByRole('button', { name: 'Next page' }).click()
    }
    if (title === 'Reports')
      await p
        .getByRole('button', { name: /SEC-12/ })
        .first()
        .click()
    expect(await header.boundingBox()).toEqual(before)
  }
  const reader = p.getByRole('article')
  const box = await reader.boundingBox()
  await p.getByRole('button', { name: 'Reindex' }).click()
  await expect(p.getByText(/Indexing ·/)).toBeVisible()
  await expect(reader).toBeVisible()
  await expect(p.getByText('Document index updated')).toBeVisible()
  expect(await reader.boundingBox()).toEqual(box)
  const sample = await p.evaluate(() => window.sample)
  console.log(test.info().project.name, JSON.stringify(sample))
  expect(sample.frames).toBeGreaterThan(0)
  expect(sample.unexpected).toBe(0)
  if (sample.cls !== null) expect(sample.cls).toBeLessThanOrEqual(0.05)
})
