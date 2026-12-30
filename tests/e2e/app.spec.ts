import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** Collect console errors and uncaught page errors for a page. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('console: ' + msg.text())
  })
  page.on('pageerror', (err) => errors.push('pageerror: ' + err.message))
  return errors
}

test('home page shows the hero, popular calculators and categories', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page).toHaveTitle(/CalcNova/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('calculated right')
  await expect(page.getByRole('heading', { name: 'Popular calculators' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Browse by category' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Open EMI Calculator/ }).first()).toBeVisible()
  expect(errors).toEqual([])
})

test('navigation links reach every main page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'All calculators' }).click()
  await expect(page).toHaveURL(/\/calculators$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All calculators')
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About CalcNova')
  await page.getByRole('link', { name: 'Privacy policy' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy Policy')
})

test('command palette opens with Ctrl+K and opens a calculator', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Search calculators' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('combobox').fill('emi')
  await dialog.getByRole('option').first().click()
  await expect(page).toHaveURL(/\/calculator\/emi-calculator$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EMI Calculator (Loan)')
})

test('EMI calculator computes the right result', async ({ page }) => {
  await page.goto('/calculator/emi-calculator')
  await page.getByLabel('Loan amount').fill('2500000')
  await page.getByLabel('Annual interest rate').fill('8.5')
  await page.getByLabel('Loan tenure').fill('20')
  await page.getByRole('button', { name: 'Calculate' }).click()
  await expect(page.getByText('₹21,696').first()).toBeVisible()
  await expect(page.getByText('₹27,06,939').first()).toBeVisible()
  await expect(page).toHaveURL(/principal=2500000/)
})

test('validation errors are shown and no result is produced', async ({ page }) => {
  await page.goto('/calculator/percentage-calculator')
  await page.getByLabel('Value X').fill('15')
  await page.getByLabel('Value Y').fill('')
  await page.getByRole('button', { name: 'Calculate' }).click()
  await expect(page.getByText('Value Y is required.')).toBeVisible()
  await expect(page.getByText('Your result will appear here')).toBeVisible()
})

test('division by zero is blocked with a clear message', async ({ page }) => {
  await page.goto('/calculator/percentage-calculator')
  await page.getByLabel('What do you want to find?').selectOption('is')
  await page.getByLabel('Value X').fill('5')
  await page.getByLabel('Value Y').fill('0')
  await page.getByRole('button', { name: 'Calculate' }).click()
  await expect(page.getByText(/cannot be zero/)).toBeVisible()
})

test('a shared link restores inputs and calculates automatically', async ({ page }) => {
  await page.goto('/calculator/percentage-calculator?mode=of&a=15&b=200')
  await expect(page.getByText('30', { exact: true }).first()).toBeVisible()
  await expect(page.getByLabel('Value X')).toHaveValue('15')
})

test('theme toggle switches to dark and persists across reload', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Switch to dark theme/ }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('button', { name: /Switch to light theme/ }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})

test('favorites and history are stored locally', async ({ page }) => {
  await page.goto('/calculator/bmi-calculator')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible()
  await page.getByLabel('Weight').fill('70')
  await page.getByLabel('Height').fill('170')
  await page.getByRole('button', { name: 'Calculate' }).click()
  await expect(page.getByText('24.2 kg/m²').first()).toBeVisible()
  await page.goto('/favorites')
  await expect(page.getByRole('link', { name: /Open BMI Calculator/ })).toBeVisible()
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Recently used' })).toBeVisible()
  await expect(page.getByRole('link', { name: /BMI Calculator/ }).last()).toBeVisible()
})

test('copy results and CSV export work', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/calculator/simple-interest-calculator')
  await page.getByLabel('Principal amount').fill('50000')
  await page.getByLabel('Annual interest rate').fill('8')
  await page.getByLabel('Time period').fill('3')
  await page.getByRole('button', { name: 'Calculate' }).click()
  await expect(page.getByText('₹12,000.00').first()).toBeVisible()

  await page.getByRole('button', { name: 'Copy results' }).click()
  await expect(page.getByText('Results copied to clipboard')).toBeVisible()
  const clip = await page.evaluate(() => navigator.clipboard.readText())
  expect(clip).toContain('Simple Interest Calculator — CalcNova')
  expect(clip).toContain('₹12,000.00')

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()])
  expect(download.suggestedFilename()).toBe('simple-interest-calculator-calcnova.csv')
})

test('search page finds calculators by keyword', async ({ page }) => {
  await page.goto('/search?q=gst')
  await expect(page.getByRole('link', { name: /Open GST Calculator/ })).toBeVisible()
  await page.goto('/search?q=zzzzqqq')
  await expect(page.getByText(/No calculator matches/)).toBeVisible()
})

test('all calculators page filters and sorts', async ({ page }) => {
  await page.goto('/calculators')
  await expect(page.getByText(/Showing 50 of 50 calculators/)).toBeVisible()
  await page.getByRole('button', { name: /^Finance/ }).click()
  await expect(page.getByText(/Showing 9 of 50 calculators/)).toBeVisible()
  await page.getByLabel('Filter calculators').fill('emi')
  await expect(page.getByText(/Showing 1 of 50 calculators/)).toBeVisible()
})

test('unknown route shows the 404 page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('could not find that page')
  await page.goto('/calculator/not-a-calculator')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('could not find that page')
})

test('every calculator page renders without console errors', async ({ page }) => {
  test.setTimeout(240_000)
  const sitemap = readFileSync(resolve('public/sitemap.xml'), 'utf8')
  const urls = [...sitemap.matchAll(/<loc>https:\/\/calcnova\.app(\/calculator\/[^<]+)<\/loc>/g)].map((m) => m[1])
  expect(urls.length).toBeGreaterThanOrEqual(40)
  const errors = watchErrors(page)
  for (const url of urls) {
    await page.goto(url)
    await expect(page.getByRole('heading', { level: 1 }), url).toBeVisible()
    await expect(page.getByRole('button', { name: 'Calculate' }), url).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Worked example' }), url).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('every category page renders its calculators', async ({ page }) => {
  for (const slug of ['math', 'finance', 'conversion', 'date-time', 'science', 'construction', 'developer', 'education']) {
    await page.goto(`/category/${slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.locator('main a[href^="/calculator/"]').count(), slug).toBeGreaterThan(0)
  }
})

test('every internal link on the home page resolves', async ({ page }) => {
  await page.goto('/')
  const hrefs = await page.locator('a[href^="/"]').evaluateAll((els) => [...new Set(els.map((e) => (e as HTMLAnchorElement).getAttribute('href')!))])
  expect(hrefs.length).toBeGreaterThan(10)
  for (const href of hrefs) {
    const res = await page.request.get(href)
    expect(res.status(), href).toBe(200)
  }
})

test('calculators work offline after the service worker caches them', async ({ page, context }) => {
  await page.goto('/calculator/emi-calculator')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // Reload once while online so the service worker controls the page and caches its chunks.
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.waitForTimeout(800)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EMI Calculator (Loan)')
  await page.getByLabel('Loan amount').fill('100000')
  await page.getByLabel('Annual interest rate').fill('10')
  await page.getByLabel('Loan tenure').fill('1')
  await page.getByRole('button', { name: 'Calculate' }).click()
  await expect(page.getByText('₹8,792').first()).toBeVisible()
  await context.setOffline(false)
})

test.describe('mobile layout', () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true })

  test('mobile menu opens and navigates', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'All calculators' }).click()
    await expect(page).toHaveURL(/\/calculators$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('All calculators')
  })

  test('a calculator is usable at 360px width without horizontal scrolling', async ({ page }) => {
    await page.goto('/calculator/emi-calculator')
    await page.getByLabel('Loan amount').fill('500000')
    await page.getByLabel('Annual interest rate').fill('9')
    await page.getByLabel('Loan tenure').fill('5')
    await page.getByRole('button', { name: 'Calculate' }).click()
    await expect(page.getByText('₹10,379').first()).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })
})
