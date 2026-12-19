import { expect, test } from '@playwright/test'

for (const colorScheme of ['light', 'dark']) {
  test('Project dropdown keeps filters stable in ' + colorScheme, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.goto('/reports')
    await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__))
    await page.evaluate(() => document.fonts.ready)
    const project = page.getByRole('combobox', { name: 'Project', exact: true })
    const filters = page.locator('main select')
    const positions = () =>
      filters.evaluateAll((fields) =>
        fields.map((field) => [field.offsetLeft, field.offsetTop, field.offsetWidth]),
      )
    for (const width of [1440, 1024, 390, 320]) {
      await page.setViewportSize({ width, height: 800 })
      await project.selectOption('0')
      const before = await positions()
      await project.selectOption({ label: 'Atlas Commerce' })
      await expect(project).toHaveValue('1')
      expect(await positions()).toEqual(before)
      if (await project.evaluate((el) => getComputedStyle(el).appearance === 'base-select')) {
        await project.click()
        const selected = project.locator('option:checked')
        await expect(selected).toBeInViewport()
        const colors = await selected.evaluate((el) => [
          getComputedStyle(el).backgroundColor,
          getComputedStyle(el.parentElement).backgroundColor,
        ])
        expect(colors[0]).not.toBe(colors[1])
        await page.keyboard.press('Escape')
        await expect(project).toBeFocused()
        expect(await positions()).toEqual(before)
      }
      await expect(project).toHaveValue('1')
    }
  })
}
