import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  cacheDir: 'node_modules/.vite-languages',
  server: { host: '127.0.0.1', port: 5191, ws: false, hmr: false },
})
await server.listen()
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const base = server.resolvedUrls.local[0]
  const errors = []
  // The root page follows the browser language, a manual choice wins afterwards.
  const expected = {
    en: ['en-GB', '', /^Mouse and controller/],
    ru: ['ru-RU', 'ru/', /^Конвертер/],
    es: ['es-MX', 'es/', /^Conversor/],
    de: ['de-AT', 'de/', /^Sensitivity-Rechner/],
    fr: ['fr-CA', 'fr/', /^Convertisseur/],
    zh: ['zh-CN', 'zh/', /^鼠标/],
  }
  // A first visit to the controller page also follows the browser language.
  const visitor = await browser.newContext({ locale: 'de-DE' })
  const landing = await visitor.newPage()
  await landing.goto(base + 'controller/?from=wz&to=apex')
  await landing.waitForURL(base + 'de/controller/?from=wz&to=apex')
  // Links made before the separate page existed still open the right mode.
  await landing.goto(base + 'de/?from=wz&to=apex&mode=pad')
  await landing.waitForURL(base + 'de/controller/?from=wz&to=apex')
  await visitor.close()
  // After a refusal a language picked by hand still holds while browsing the site.
  const strict = await browser.newContext({ locale: 'ru-RU' })
  const refusal = await strict.newPage()
  await refusal.goto(base)
  await refusal.waitForURL(base + 'ru/')
  await refusal.locator('#forget').click()
  await refusal.locator('#lang').selectOption('en')
  await refusal.waitForURL((url) => url.pathname === '/')
  await refusal.locator('#result').waitFor()
  assert.ok(await refusal.locator('#consent').isHidden())
  await refusal.locator('.pairs a').first().click()
  await refusal.waitForURL(/to=val/)
  await refusal.reload()
  await refusal.locator('#result').waitFor()
  assert.equal(new URL(refusal.url()).pathname, '/')
  await refusal.locator('#from [data-key=sens]').fill('2')
  const kept = () => refusal.evaluate(() => Object.keys(localStorage).sort())
  assert.deepEqual(await kept(), ['flickport.storage'])
  // The footer link changes the decision in both directions.
  await refusal.locator('#storage').click()
  await refusal.locator('#keep').click()
  assert.deepEqual(await kept(), ['flickport.lang', 'flickport.storage', 'flickport.v1'])
  await refusal.locator('#storage').click()
  await refusal.locator('#forget').click()
  assert.deepEqual(await kept(), ['flickport.storage'])
  // The privacy page is reachable after switching tabs and leads back to the choice.
  await refusal.locator('#pad').click()
  await refusal.waitForURL((url) => url.pathname === '/controller/')
  await refusal.locator('#privacy').click()
  await refusal.waitForURL(base + 'privacy/')
  for (const [code, [, folder]] of Object.entries(expected)) {
    const response = await refusal.goto(base + folder + 'privacy/')
    assert.equal(response.status(), 200)
    assert.equal(await refusal.locator('html').getAttribute('lang'), code === 'zh' ? 'zh-CN' : code)
    assert.equal(await refusal.locator('.policy h2').count(), 6)
    assert.ok(await refusal.locator('#support').isVisible())
    assert.equal(await refusal.locator('.project a').count(), 3)
    assert.doesNotMatch(await refusal.content(), /%\w+%|<!--(head|links|tabs|seo)-->|\]\(/)
  }
  await refusal.goto(base + 'ru/privacy/')
  await refusal.locator('.policy a[href$="#storage"]').click()
  await refusal.waitForURL((url) => url.pathname === '/ru/' && !url.hash)
  await refusal.locator('#keep').click()
  assert.ok((await kept()).includes('flickport.v1'))
  await strict.close()
  await Promise.all(
    Object.values(expected).map(async ([locale, path, heading]) => {
      const context = await browser.newContext({ locale, viewport: { width: 320, height: 800 } })
      const tab = await context.newPage()
      tab.on('pageerror', (err) => errors.push(locale + ' ' + err.message))
      await tab.goto(base + '?from=val&to=cs2')
      await tab.waitForURL(base + path + '?from=val&to=cs2')
      await tab.locator('#result').waitFor()
      await tab.locator('#keep').click()
      assert.match(await tab.locator('h1').innerText(), heading)
      assert.match(await tab.locator('#from .select').innerText(), /VALORANT/)
      assert.equal(await tab.locator('link[hreflang]').count(), 7)
      assert.match(await tab.title(), /Xbox.*PlayStation/)
      if (path === '') {
        // Static controller numbers match the converter opened by the same link.
        const items = await tab
          .locator('.pairs a[href^="controller/"]:has(b)')
          .evaluateAll((links) =>
            links.map((a) => [a.getAttribute('href'), a.querySelector('b').textContent.split(' → ')[1]]),
          )
        assert.ok(items.length >= 5)
        const check = await context.newPage()
        for (const [href, value] of items) {
          await check.goto(base + href)
          await check.locator('#result').waitFor()
          assert.equal(await check.locator('#result').innerText(), value, href)
        }
        await check.close()
      }
      for (const mode of ['#pad', '#mouse']) {
        await tab.locator(mode).click()
        await tab.locator('#from [data-advanced]').click()
        const text = await tab.locator('body').innerText()
        assert.ok(!/undefined|\$\{|%\w+%|=>/.test(text), locale + ' has an unfilled string')
        if (path !== 'ru/')
          assert.ok(!/[а-яё]/i.test(text.replace('Русский', '')), locale + ' has Russian text')
        assert.ok(
          await tab.evaluate(() => document.body.scrollWidth <= innerWidth),
          'overflow ' + locale,
        )
      }
      // The controller page has its own text and keeps the language.
      await tab.goto(base + path + 'controller/')
      await tab.locator('#resultY').waitFor()
      assert.equal(await tab.locator('#pad').getAttribute('aria-current'), 'page')
      assert.match(await tab.title(), /Xbox.*PlayStation/)
      assert.ok(
        (await tab.locator('link[rel=canonical]').getAttribute('href')).endsWith(
          '/' + path + 'controller/',
        ),
      )
      assert.equal(await tab.locator('.pairs a').count(), 24)
      assert.ok(await tab.locator('.intro img').evaluate((img) => img.naturalWidth > 0))
      assert.ok(await tab.evaluate(() => document.body.scrollWidth <= innerWidth), 'overflow ' + locale)
      // Tabs move between the two pages without reloading the range.
      const title = await tab.locator('h1').innerText()
      await tab.evaluate(() => (window.kept = true))
      await tab.locator('#mouse').click()
      await tab.waitForURL((url) => url.pathname === '/' + path)
      await tab.waitForFunction((old) => document.querySelector('h1').innerText !== old, title)
      assert.match(await tab.locator('h1').innerText(), heading)
      assert.equal(await tab.locator('#resultY').count(), 0)
      assert.equal(await tab.locator('.pairs').count(), 2)
      await tab.goBack()
      await tab.waitForFunction((old) => document.querySelector('h1').innerText === old, title)
      assert.equal(new URL(tab.url()).pathname, '/' + path + 'controller/')
      assert.equal(await tab.locator('#pad').getAttribute('aria-current'), 'page')
      await tab.locator('#resultY').waitFor()
      assert.ok(await tab.evaluate(() => window.kept))
      const icon = await tab.locator('link[rel=icon]').evaluate((link) => link.href)
      assert.equal(new URL(icon).pathname, '/mark.svg')
      const other = path === 'fr/' ? 'es' : 'fr'
      await tab.locator('#lang').selectOption(other)
      await tab.waitForURL((url) => url.pathname === `/${other}/controller/`)
      await tab.locator('#resultY').waitFor()
      await tab.locator('#mouse').click()
      await tab.waitForURL((url) => url.pathname === `/${other}/`)
      await tab.locator('#lang').selectOption(path ? path.slice(0, 2) : 'en')
      await tab.waitForURL((url) => url.pathname === '/' + path)
      const next = path === 'de/' ? 'en' : 'de'
      await tab.locator('#lang').selectOption(next)
      await tab.waitForURL((url) => url.pathname === (next === 'en' ? '/' : '/de/'))
      await tab.goto(base)
      await tab.waitForURL(base + (next === 'en' ? '' : 'de/') + '*')
      await context.close()
    }),
  )
  assert.deepEqual(errors, [])
  console.log('languages test passed')
} finally {
  await browser.close()
  await server.close()
}
