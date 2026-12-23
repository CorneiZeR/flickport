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
  assert.match(await sony.locator('#tips').innerText(), /R2.*L2.*○.*L1 \/ R1/)
  assert.ok(!/RT|LB/.test(await sony.locator('#tips').innerText()))
  await sony.locator('#settings').click()
  await sony.locator('#claw').check()
  assert.match(await sony.locator('#tips').innerText(), /R1.*L1.*○.*L2 \/ R2/)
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
  // L1 aims in claw grip, the circle button changes the weapon, Options ends the test.
  await sony.evaluate(() => (window.mock.buttons[4].pressed = true))
  await sony.locator('#field.sighted').waitFor()
  await sony.evaluate(() => (window.mock.buttons[1].pressed = true))
  await sony.locator('#field.scoped').waitFor()
  // D-pad up picks the next scope.
  const before = parseFloat(await sony.locator('#zoom').innerText())
  await sony.evaluate(() => (window.mock.buttons[12].pressed = true))
  await sony.waitForFunction((n) => parseFloat(document.querySelector('#zoom').textContent) > n, before)
  await sony.evaluate(() => (window.mock.buttons[9].pressed = true))
  await sony.waitForFunction(() => !document.querySelector('#field.running'))
  await sony.close()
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
