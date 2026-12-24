import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  cacheDir: 'node_modules/.vite-games',
  server: { host: '127.0.0.1', port: 5193, ws: false, hmr: false },
})
await server.listen()
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const base = server.resolvedUrls.local[0]
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1366, height: 850 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(8000)
  const get = (selector) => page.locator(selector)
  // A page about one game opens the converter with it and links to every other game.
  await page.goto(base + 'black-ops-7-sensitivity/')
  await get('#result').waitFor()
  await get('#keep').click()
  assert.match(await get('h1').innerText(), /Black Ops 7/)
  assert.match(await get('meta[name=description]').getAttribute('content'), /BO7/)
  assert.match(await get('#from .select').innerText(), /Black Ops 7/)
  assert.equal(await get('link[hreflang]').count(), 7)
  assert.equal(await get('.game-links a').count(), 39)
  JSON.parse(await get('script[type="application/ld+json"]').textContent())
  // The numbers in the text are the numbers of the converter.
  const link = get('.pairs a[href="?from=bo7&to=val"]')
  const value = (await link.locator('b').innerText()).split(' → ')[1]
  await link.click()
  await page.waitForURL(/to=val/)
  await get('#result').waitFor()
  assert.equal(await get('#result').innerText(), value)
  // Tabs and the back button keep the address of the game page.
  await get('#pad').click()
  await page.waitForURL((url) => url.pathname === '/controller/')
  await page.goBack()
  await page.waitForFunction(() => /Black Ops 7/.test(document.querySelector('h1').innerText))
  await get('#lang').selectOption('de')
  await page.waitForURL((url) => url.pathname === '/de/black-ops-7-sensitivity/')
  // Fields of view differ, so the way of matching can be chosen.
  await page.goto(base + 'de/?from=val&to=fn&sens=0.4')
  await get('#result').waitFor()
  const turn = await get('#result').innerText()
  await get('#matching select').selectOption('view')
  assert.notEqual(await get('#result').innerText(), turn)
  await get('#matching .help').click()
  await get('#close').click()
  await get('#matching select').selectOption('turn')
  assert.equal(await get('#result').innerText(), turn)
  await page.goto(base + 'de/?from=cs2&to=csgo')
  await get('#result').waitFor()
  assert.ok(await get('#matching').isHidden())
  // The vertical multiplier of one game becomes the second sensitivity of another.
  await page.goto(base + 'de/?from=pubg&to=fn')
  await get('#mouseY b').waitFor()
  const equal = Number(await get('#mouseY b').innerText())
  await get('#from [data-advanced]').click()
  await get('#from [data-key=vertical]').fill('0.5')
  assert.ok(Math.abs(Number(await get('#mouseY b').innerText()) / equal - 0.5) < 0.02)
  await get('#swap').click()
  await get('#from [data-key=vertical]').waitFor()
  assert.equal(await get('#mouseY b').innerText(), '0.5')
  // Settings files of both stores are found among others, and one of them is loaded.
  const text = (value) => {
    const size = Buffer.alloc(4)
    size.writeInt32LE(value.length + 1)
    return Buffer.concat([size, Buffer.from(value + '\0')])
  }
  const saved = (options) =>
    Buffer.concat([
      Buffer.from('GVAS'),
      ...Object.entries(options).flatMap(([key, value]) => [text('GameplayOption.' + key), text(value)]),
    ])
  const settings = (sens) =>
    saved({
      'Controls.MouseSensitivity': sens,
      'Camera.FOV': '95.0',
      'Controls.MouseZoomSensitivity': '0.8',
      'Controls.MouseScopedZoomSensitivity': '0.7',
      'Controls.Mouse.FocalLengthSensitivityScaling': 'true',
    })
  const upload = (name, buffer) => ({ name, mimeType: 'application/octet-stream', buffer })
  await page.goto(base + 'de/?from=cs2&to=val')
  await get('#result').waitFor()
  assert.equal(await get('[data-load]').count(), 0)
  await page.goto(base + 'de/?from=finals&to=val')
  await get('[data-load]').click()
  await get('#files').setInputFiles([upload('EmbarkOptionSaveGame.sav', Buffer.from('broken'))])
  await get('#found p').waitFor()
  await get('#files').setInputFiles([
    upload('EmbarkOptionSaveGame.sav', settings('33.0')),
    upload('EmbarkOptionSaveGame_1234567890123456.sav', settings('44.0')),
    upload('DialogueHistory.sav', Buffer.from('GVAS')),
  ])
  await get('#found button').first().waitFor()
  assert.equal(await get('#found button').count(), 2)
  await get('#found button').filter({ hasText: 'Xbox' }).click()
  assert.ok(await get('#modal').isHidden())
  assert.equal(await get('#from [data-key=sens]').inputValue(), '44')
  assert.equal(await get('#from [data-ads=ads]').inputValue(), '80')
  assert.equal(await get('#from [data-ads=scoped]').inputValue(), '70')
  // The indicator counts turned degrees and resets with the scores.
  await page.goto(base + 'de/?from=cs2&to=val&sens=1')
  await page.waitForFunction(() => !document.querySelector('#start')?.disabled)
  await get('#start').click()
  await get('#field.running').waitFor()
  await page.evaluate(() =>
    document.dispatchEvent(new MouseEvent('mousemove', { movementX: 1000, movementY: 0 })),
  )
  await page.waitForFunction(() => /22\.0°/.test(document.querySelector('#angle').textContent))
  await page.keyboard.press('r')
  await page.waitForFunction(() => / 0\.0°/.test(document.querySelector('#angle').textContent))
  await page.keyboard.press('Escape')
  // Every game page fits a phone.
  await page.setViewportSize({ width: 320, height: 800 })
  for (const path of ['ru/overwatch', 'fr/hunt-showdown', 'zh/delta-force', 'es/arc-raiders']) {
    await page.goto(`${base + path}-sensitivity/`)
    await get('#result').waitFor()
    const text = await get('body').innerText()
    assert.ok(!/undefined|NaN|\$\{|%\w+%|=>/.test(text), path)
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth), 'overflow ' + path)
  }
  assert.deepEqual(errors, [])
  console.log('games test passed')
} finally {
  await browser.close()
  await server.close()
}
