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
  assert.match(await sony.locator('#tips').innerText(), /R2.*L1 \/ R1/)
  assert.ok(!/RT|LB/.test(await sony.locator('#tips').innerText()))
  await sony.locator('#settings').click()
  await sony.locator('#claw').check()
  assert.match(await sony.locator('#tips').innerText(), /R1.*L2 \/ R2/)
  await sony.locator('#labels').selectOption('xbox')
  assert.match(await sony.locator('#tips').innerText(), /RB.*LT \/ RT/)
  await sony.locator('#close').click()
  await sony.locator('#start').click()
  await sony.locator('#field.running').waitFor()
  await sony.evaluate(() => (window.mock.buttons[5].pressed = true))
  await sony.waitForFunction(() => /\/ 1/.test(document.querySelector('#live0').textContent))
  await sony.evaluate(() => (window.mock.buttons[7].pressed = true))
  await sony.waitForFunction(() => document.querySelector('#live1').ariaPressed === 'true')
  await sony.close()
  assert.deepEqual(errors, [])
  console.log('gamepad test passed')
} finally {
  await browser.close()
  await server.close()
}
