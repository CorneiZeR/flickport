import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  cacheDir: 'node_modules/.vite-gamepad',
  server: { host: '127.0.0.1', port: 5192, ws: false, hmr: false },
})
await server.listen()
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const base = server.resolvedUrls.local[0]
  const errors = []
  // Button names follow the controller, claw grip swaps shoulders and triggers.
  const sony = await browser.newPage({ locale: 'en-US' })
  sony.setDefaultTimeout(8000)
  sony.on('pageerror', (err) => errors.push(err.message))
  await sony.addInitScript(() => {
    window.mock = {
      id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.mock] })
  })
  await sony.goto(base + '?mode=pad')
  await sony.waitForFunction(() => document.querySelector('#status').textContent.startsWith('DualSense'))
  assert.match(await sony.locator('#tips').innerText(), /R2.*L2.*△.*L1 \/ R1/)
  assert.ok(!/RT|LB/.test(await sony.locator('#tips').innerText()))
  await sony.locator('#settings').click()
  await sony.locator('#claw').check()
  assert.match(await sony.locator('#tips').innerText(), /R1.*L1.*△.*L2 \/ R2/)
  // The light aim assist is on until it is switched off.
  assert.ok(await sony.locator('#assist').isChecked())
  await sony.locator('#assist').uncheck()
  await sony.locator('#assist').check()
  await sony.locator('#labels').selectOption('xbox')
  assert.match(await sony.locator('#tips').innerText(), /RB.*LT \/ RT/)
  await sony.locator('#close').click()
  await sony.locator('#start').click()
  await sony.locator('#field.running').waitFor()
  await sony.evaluate(() => (window.mock.buttons[5].pressed = true))
  await sony.waitForFunction(() => /\/ 1/.test(document.querySelector('#live0').textContent))
  await sony.evaluate(() => (window.mock.buttons[7].pressed = true))
  await sony.waitForFunction(() => document.querySelector('#live1').ariaPressed === 'true')
  // L1 aims in claw grip, the triangle button changes the weapon, Options ends the test.
  await sony.evaluate(() => (window.mock.buttons[4].pressed = true))
  await sony.locator('#field.sighted').waitFor()
  await sony.evaluate(() => (window.mock.buttons[3].pressed = true))
  await sony.locator('#field.scoped').waitFor()
  // D-pad up picks the next scope.
  const before = parseFloat(await sony.locator('#zoom').innerText())
  await sony.evaluate(() => (window.mock.buttons[12].pressed = true))
  await sony.waitForFunction((n) => parseFloat(document.querySelector('#zoom').textContent) > n, before)
  await sony.evaluate(() => (window.mock.buttons[9].pressed = true))
  await sony.waitForFunction(() => !document.querySelector('#field.running'))
  await sony.close()
  // Aiming with the pistol follows the multiplier of the game: 260 / 90 times the zoom.
  const slow = await browser.newPage({ locale: 'en-US' })
  slow.setDefaultTimeout(8000)
  slow.on('pageerror', (err) => errors.push(err.message))
  await slow.addInitScript(() => {
    window.mock = {
      id: 'Xbox Wireless Controller (Vendor: 045e Product: 0b13)',
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.mock] })
  })
  await slow.goto(base + 'controller/?from=mw4&to=bf6')
  await slow.waitForFunction(() => document.querySelector('#swapKey').textContent === 'LB / RB')
  assert.match(await slow.locator('#report').getAttribute('href'), /\/issues\/new\/choose$/)
  await slow.locator('#start').click()
  await slow.locator('#field.running').waitFor()
  const seconds = async () => parseFloat((await slow.locator('#turn').innerText()).replace(/^\D+/, ''))
  const fromHip = await seconds()
  await slow.evaluate(() => (window.mock.buttons[6].pressed = true))
  await slow.locator('#field.sighted').waitFor()
  const ratio = (await seconds()) / fromHip
  assert.ok(Math.abs(ratio - (260 / 90) * 1.224) < 0.06, 'Aiming is ' + ratio + ' times slower')
  // Every setting explains itself, and the label still belongs to its control.
  await slow.locator('[data-advanced=from]').click()
  await slow.locator('[data-advanced=to]').click()
  const silent = await slow
    .locator('.pair label:not(:has(.help)):not(.zooms label)')
    .evaluateAll((labels) => labels.map((label) => label.textContent))
  assert.deepEqual(silent, [])
  assert.ok(
    await slow
      .locator('.pair label:has(input, select)')
      .evaluateAll((labels) => labels.every((label) => /INPUT|SELECT/.test(label.control.tagName))),
  )
  await slow.locator('#to [data-help=coefficient]').click()
  assert.match(await slow.locator('#modal').innerText(), /not the distance to your monitor/)
  await slow.locator('#close').click()
  await slow.locator('#to [data-help=acceleration]').click()
  assert.match(await slow.locator('#modal').innerText(), /pushed all the way/)
  await slow.locator('#close').click()
  // The assumed acceleration is visible, and the source game has its own vertical ratio.
  assert.match(await slow.locator('#zones').innerText(), /acceleration\s*0%/i)
  await slow.goto(base + 'controller/?from=bf6&to=bf2042')
  assert.match(await slow.locator('#zones').innerText(), /acceleration\s*70%/i)
  await slow.locator('[data-advanced=from]').click()
  await slow.locator('#from [data-key=ratio]').fill('56')
  assert.match(await slow.locator('#warnings').innerText(), /Vertical Aim Ratio to 56%/)
  await slow.locator('#from [data-key=acceleration]').fill('30')
  assert.match(await slow.locator('#zones').innerText(), /acceleration\s*30%/i)
  await slow.goto(base + 'controller/?from=fn&to=arc')
  await slow.locator('[data-advanced=from]').click()
  await slow.locator('#from [data-key=boost]').fill('20')
  await slow.locator('#from [data-key=ramp]').fill('0.25')
  assert.equal(await slow.locator('#from input:invalid').count(), 0)
  await slow.locator('[data-advanced=to]').click()
  assert.equal(await slow.locator('#to [data-key=boost]').inputValue(), '40')
  await slow.close()
  // 1.75 works on the new Call of Duty scale and is explained on the old one.
  const scale = await browser.newPage({ locale: 'en-US' })
  for (const typed of ['1.75', '1,75']) {
    await scale.goto(base + 'controller/?from=wz&to=bo6')
    const field = scale.locator('#from [data-key=sens]')
    await field.fill('')
    await field.pressSequentially(typed)
    assert.equal(await scale.locator('#result').innerText(), '1.75')
    await scale.goto(base + 'controller/?from=mw3&to=wz')
    await field.fill('')
    await field.pressSequentially(typed)
    assert.match(
      await scale.locator('#warnings').innerText(),
      /Whole numbers only.*1 to 20[^]*0\.10–4\.00/,
    )
  }
  await scale.close()
  assert.deepEqual(errors, [])
  console.log('gamepad test passed')
} finally {
  await browser.close()
  await server.close()
}
