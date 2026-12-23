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
    en: ['en-GB', '', /^Sensitivity/],
    ru: ['ru-RU', 'ru/', /^Конвертер/],
    es: ['es-MX', 'es/', /^Conversor/],
    de: ['de-AT', 'de/', /^Sensitivity-Rechner/],
    fr: ['fr-CA', 'fr/', /^Convertisseur/],
    zh: ['zh-CN', 'zh/', /^游戏/],
  }
  await Promise.all(
    Object.values(expected).map(async ([locale, path, heading]) => {
      const context = await browser.newContext({ locale, viewport: { width: 320, height: 800 } })
      const tab = await context.newPage()
      tab.on('pageerror', (err) => errors.push(locale + ' ' + err.message))
      await tab.goto(base + '?from=val&to=cs2')
      await tab.waitForURL(base + path + '?from=val&to=cs2')
      await tab.locator('#result').waitFor()
      assert.match(await tab.locator('h1').innerText(), heading)
      assert.match(await tab.locator('#from .select').innerText(), /VALORANT/)
      assert.equal(await tab.locator('link[hreflang]').count(), 7)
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
