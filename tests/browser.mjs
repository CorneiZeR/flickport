import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 5190 } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1366, height: 850 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(5000)
  await page.goto(server.resolvedUrls.local[0])
  const get = (selector) => page.locator(selector)
  await get('#result').waitFor()
  assert.equal(await get('#result').innerText(), '5.00')
  // Nothing is stored before the visitor agrees.
  assert.equal(await page.evaluate(() => localStorage.length), 0)
  await get('#keep').click()
  assert.ok(await get('#consent').isHidden())
  await get('#from [data-key=sens]').fill('1.2')
  await get('#to [data-key=dpi]').fill('1600')
  assert.equal(await get('#result').innerText(), '2.00')
  await get('#swap').click()
  assert.equal(await get('#result').innerText(), '1.2')
  await get('#swap').click()
  await get('#to .select').click()
  await get('#query').fill('bf6')
  await get('[data-game=bf6]').click()
  await get('#to [data-key=dpi]').fill('800')
  assert.equal(await get('#result').innerText(), '13.9')
  await get('#from [data-key=sens]').fill('0')
  assert.ok(await get('#start').isDisabled())
  await get('#from [data-key=sens]').fill('1.5')
  await page.reload()
  await get('#start').waitFor()
  assert.match(await get('#to .select').innerText(), /Battlefield 6/)
  await get('#start').click()
  await get('#field.running').waitFor()
  assert.match(await get('#fps').innerText(), /FPS/)
  // Aim at the third sphere with CS2 1.5 × 0.022° per count.
  await page.evaluate(() =>
    document.dispatchEvent(new MouseEvent('mousemove', { movementX: 381, movementY: -37 })),
  )
  await page.mouse.down()
  await page.mouse.up()
  assert.match(await get('#live0').innerText(), /1 \/ 1/)
  // Settings switch without leaving the test and keep separate scores.
  await page.keyboard.press('e')
  assert.equal(await get('#live1').getAttribute('aria-pressed'), 'true')
  assert.ok(await get('#field.running').isVisible())
  await page.mouse.down()
  await page.mouse.up()
  assert.match(await get('#live1').innerText(), /\/ 1/)
  assert.match(await get('#live0').innerText(), /1 \/ 1/)
  await page.keyboard.press('e')
  // Counter-Strike has no pistol sights, Battlefield does. The rifle has a scope from 2x upwards.
  const hip = await get('#turn').innerText()
  await page.mouse.down({ button: 'right' })
  await page.waitForTimeout(400)
  assert.equal(await get('#field.sighted').count(), 0)
  assert.ok(await get('#zoom').isHidden())
  assert.match(await get('#toast').innerText(), /no sights/)
  assert.equal(await get('#turn').innerText(), hip)
  await page.keyboard.press('e')
  await get('#field.sighted').waitFor()
  assert.equal(await get('#field.scoped').count(), 0)
  assert.equal(await get('#zoom').innerText(), '1x')
  await page.mouse.up({ button: 'right' })
  await page.waitForFunction(() => !document.querySelector('#field.sighted'))
  await page.keyboard.press('e')
  await page.waitForFunction(() =>
    performance.getEntriesByType('resource').some((r) => r.name.includes('rifle.glb')),
  )
  await page.keyboard.press('q')
  await page.waitForTimeout(700)
  await page.mouse.down({ button: 'right' })
  await get('#field.scoped').waitFor()
  assert.equal(await get('#zoom').innerText(), '2.7x')
  await get('#canvas').dispatchEvent('wheel', { deltaY: -120 })
  assert.equal(await get('#zoom').innerText(), '7.6x')
  await get('#canvas').dispatchEvent('wheel', { deltaY: -120 })
  assert.equal(await get('#zoom').innerText(), '11.4x')
  await page.mouse.up({ button: 'right' })
  await get('#zoom').waitFor({ state: 'hidden' })
  await page.keyboard.press('q')
  assert.equal(await get('#live0').getAttribute('aria-pressed'), 'true')
  await page.evaluate(() => document.exitPointerLock())
  await page.waitForFunction(() => !document.pointerLockElement)
  await get('#reset').click()
  assert.match(await get('#live0').innerText(), /0 \/ 0/)
  await get('#audio').click()
  assert.equal(await get('#audio').getAttribute('aria-pressed'), 'false')
  await get('#pad').click()
  assert.equal(await get('#result').innerText(), '1.60')
  await get('#from [data-advanced]').click()
  await get('#from [data-key=curve]').selectOption('dynamic')
  assert.equal(await get('#to [data-key=curve]').inputValue(), 'dynamic')
  assert.equal(await get('#from [data-key=power]').count(), 0)
  assert.equal(await get('#from [data-key=boost]').count(), 0)
  await get('#to .select').click()
  assert.equal(await get('[data-game=cs2]').count(), 0)
  await get('[data-game=finals]').click()
  assert.equal(await get('#to [data-key=curve] option[value=dynamic]').count(), 0)
  assert.equal(await get('#to [data-key=curve] option[value=sinusoidal]').count(), 1)
  await get('#to .select').click()
  await get('[data-game=bf6]').click()
  assert.equal(await get('#resultY').count(), 0)
  // Curve, stick thresholds and aiming multipliers are all converted.
  assert.match(await get('#zones').innerText(), /5%[^]*99%/)
  assert.equal(await get('#to [data-out="1"]').innerText(), '35')
  await get('#from [data-ads="1"]').fill('2')
  assert.equal(await get('#to [data-out="1"]').innerText(), '69')
  assert.equal(await get('#to [data-key=curve]').inputValue(), 'dynamic')
  await get('#to .select').click()
  await get('[data-game=wz]').click()
  await get('#from [data-key=inner]').fill('49')
  await get('#from [data-key=outer]').fill('40')
  assert.ok(await get('#start').isDisabled())
  await get('#from [data-key=inner]').fill('6')
  await page.evaluate(() => {
    window.mock = {
      id: 'Test',
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0.7, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.mock] })
  })
  await get('#start').click()
  await page.evaluate(() => (window.mock.buttons[7].pressed = true))
  await page.waitForFunction(() => /\/ 1/.test(document.querySelector('#live0').textContent))
  await page.evaluate(() => (window.mock.buttons[5].pressed = true))
  await page.waitForFunction(() => document.querySelector('#live1').ariaPressed === 'true')
  await page.keyboard.press('Escape')
  // The size of the window changes neither the resolution nor the shape of the picture.
  const view = () =>
    page.evaluate(() => {
      const c = document.querySelector('#canvas')
      const box = c.getBoundingClientRect()
      const monitor = document.querySelector('#monitor').getBoundingClientRect()
      const [, height] = document.querySelector('#size').textContent.match(/× (\d+)/)
      return {
        shape: box.width / box.height,
        buffer: c.width / c.height,
        label: height === String(c.height),
        bars: monitor.width - box.width > 20,
      }
    })
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.02, a + ' ≠ ' + b)
  const live = (await get('#live0').getAttribute('aria-pressed')) === 'true' ? 'from' : 'to'
  const option = (key, value) => get(`[data-side=${live}] [data-picture=${key}][value="${value}"]`)
  await get('#size').click()
  assert.ok(await option('bars', 'true').isDisabled())
  await option('format', '4:3').click()
  assert.equal(await option('resolution', '1440x1080').getAttribute('aria-pressed'), 'true')
  await option('resolution', '1280x960').click()
  let shown = await view()
  near(shown.shape, 16 / 9)
  near(shown.buffer, 4 / 3)
  assert.ok(shown.label && !shown.bars)
  // Any other resolution can be typed in. A half-typed number changes nothing.
  await option('own', '').click()
  const size = (key) => get(`[data-side=${live}] [data-size=${key}]`)
  await size('width').fill('12')
  assert.match(await get('#size').textContent(), /4:3/)
  await size('width').fill('1080')
  await size('height').fill('1080')
  near((await view()).buffer, 1)
  assert.match(await get('#size').textContent(), /1080 × 1080 · 1.00:1/)
  await size('width').fill('1440')
  assert.equal(await option('format', '4:3').getAttribute('aria-pressed'), 'true')
  await option('bars', 'true').click()
  await get('#close').click()
  await get('#expand').click()
  assert.ok(await get('.expanded').isVisible())
  await page.waitForTimeout(200)
  shown = await view()
  near(shown.shape, 4 / 3)
  near(shown.buffer, 4 / 3)
  assert.ok(shown.label && shown.bars)
  // Full screen uses the whole screen, and the controls take no height from the picture.
  const covers = () =>
    page.evaluate(() => {
      const box = document.querySelector('#field').getBoundingClientRect()
      const monitor = document.querySelector('#monitor')
      return {
        full: !!document.fullscreenElement,
        gaps: [box.x, box.y, innerWidth - box.right, innerHeight - box.bottom],
        // The monitor keeps its shape, so it touches two edges of a screen of another shape.
        free: Math.min(innerWidth - monitor.clientWidth, innerHeight - monitor.clientHeight),
      }
    })
  assert.deepEqual(await covers(), { full: true, gaps: [0, 0, 0, 0], free: 0 })
  // The support button stays on top in the corner and covers no controls.
  const corner = () =>
    page.evaluate(() => {
      const button = document.querySelector('#support')
      const box = button.getBoundingClientRect()
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
      const covered = [...document.querySelectorAll('#start, #tips, #device')].some((el) => {
        const b = el.getBoundingClientRect()
        const range = document.createRange()
        range.selectNodeContents(el)
        const c = range.getBoundingClientRect()
        return c.right > box.left && c.bottom > box.top && c.top < box.bottom && b.width > 0
      })
      return {
        top: button.contains(hit),
        right: innerWidth - box.right,
        bottom: innerHeight - box.bottom,
        covered,
      }
    })
  const place = await corner()
  assert.ok(
    place.top && !place.covered && place.right <= 40 && place.bottom <= 24,
    JSON.stringify(place),
  )
  // The browser leaves full screen by itself, and the page follows.
  await page.evaluate(() => document.exitFullscreen())
  await get('.expanded').waitFor({ state: 'detached' })
  await get('#expand').click()
  await page.waitForFunction(() => document.fullscreenElement)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.fullscreenElement)
  assert.equal(await get('.expanded').count(), 0)
  await get('#mouse').click()
  // Changing DPI after two-point calibration must invalidate measured centimetres.
  await get('#from [data-advanced]').click()
  for (const key of ['yaw', 'vertical', 'threshold', 'cap', 'fov', 'accel', 'power']) {
    assert.equal(await get('#from [data-key=' + key + ']').count(), 0)
  }
  await get('#from [data-key=measured]').check()
  await get('#from [data-key=cmA]').fill('60')
  await get('#from [data-key=cmB]').fill('30')
  assert.equal(await get('#fromDistance').innerText(), '40.00')
  await get('#from [data-key=dpi]').fill('1000')
  assert.ok(!(await get('#from [data-key=measured]').isChecked()))
  await get('#settings').click()
  await get('#raw').uncheck()
  await get('#settings').click()
  await get('#calibrate').click()
  await page.waitForFunction(() => !!document.pointerLockElement)
  await page.evaluate(() => document.dispatchEvent(new MouseEvent('mousemove', { movementX: 4000 })))
  await page.keyboard.press('Space')
  await page.waitForFunction(() => !document.pointerLockElement)
  assert.ok((await get('#toast').textContent()).includes('0.98425'))
  // The sky has no visible seam where the texture edges meet.
  const seam = await page.evaluate(async () => {
    const { yard } = await import('/src/yard.ts')
    const { scene } = yard()
    const sky = scene.getObjectByName('Sky').material.map.image
    const c = sky.getContext('2d')
    const [a, b] = [0, sky.width - 1].map((x) => c.getImageData(x, 0, 1, sky.height).data)
    return a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length
  })
  assert.ok(seam < 1.5, 'sky seam ' + seam)
  // Shared links select both games and the values.
  const linked = await browser.newPage({ locale: 'en-US' })
  await linked.goto(server.resolvedUrls.local[0] + '?from=val&to=cs2&sens=0.5&dpi=1600')
  assert.match(await linked.locator('#from .select').innerText(), /VALORANT/)
  assert.equal(await linked.locator('#result').innerText(), '1.591')
  assert.equal(await linked.locator('#to [data-key=dpi]').inputValue(), '1600')
  assert.equal(await linked.locator('h1').count(), 1)
  assert.equal(await linked.locator('header').count(), 0)
  assert.ok((await linked.locator('.pairs a').count()) > 10)
  JSON.parse(await linked.locator('script[type="application/ld+json"]').textContent())
  await linked.close()
  const missingModel = await browser.newPage({ locale: 'en-US' })
  await missingModel.route(/\.glb(\?|$)/, (route) =>
    route.request().resourceType() === 'fetch' ? route.abort() : route.continue(),
  )
  await missingModel.goto(server.resolvedUrls.local[0])
  await missingModel.locator('.fail').waitFor({ timeout: 5000 })
  assert.match(await missingModel.locator('.fail').innerText(), /model/)
  assert.equal(await missingModel.locator('#result').innerText(), '5.00')
  await missingModel.close()
  const fallback = await browser.newPage({ locale: 'en-US' })
  await fallback.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null))
  await fallback.goto(server.resolvedUrls.local[0])
  await fallback.locator('.fail').waitFor({ timeout: 5000 })
  assert.equal(await fallback.locator('#result').innerText(), '5.00')
  assert.ok(await fallback.locator('#start').isDisabled())
  await fallback.close()
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 840 })
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth), 'overflow ' + width)
  }
  assert.deepEqual(errors, [])
  console.log('Browser smoke test passed')
} finally {
  await browser.close()
  await server.close()
}
