import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { createAvatar } from '../src/avatar.ts'
import { createBody } from '../src/body.ts'

async function load(t: { after(fn: () => void): void }) {
  // Load the shipped geometry. The browser test exercises actual image decoding.
  const bytes = await readFile(new URL('../src/models/view.glb', import.meta.url))
  const original = { self: globalThis.self, createImageBitmap: globalThis.createImageBitmap }
  Object.assign(globalThis, {
    self: globalThis,
    createImageBitmap: async () => ({ width: 1, height: 1 }),
  })
  t.after(() => Object.assign(globalThis, original))
  return (
    await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(Uint8Array.from(bytes).buffer, '')
  ).scene
}
const at = (o: T.Object3D) => {
  o.updateWorldMatrix(true, false)
  return o.getWorldPosition(new T.Vector3())
}
const run = (body: ReturnType<typeof createBody>, from: number, to: number, seconds: number) => {
  const frames = Math.round(seconds * 120)
  for (let i = 1; i <= frames; i++) body.update(from + ((to - from) * i) / frames, 1 / 120)
}

test('Feet stay on the same spot of the floor while the view turns a little', async (t) => {
  const body = createBody(await load(t))
  const before = body.joints.map((j) => at(j.Foot))
  run(body, 0, 0.5, 0.5)
  body.joints.forEach((j, i) => assert.ok(at(j.Foot).distanceTo(before[i]) < 1e-6))
})
test('Bones keep their anatomical length in every pose', async (t) => {
  const body = createBody(await load(t))
  let previous = 0
  for (const yaw of [0, 0.6, -1.4, 3, 9, 9.1]) {
    run(body, previous, yaw, 0.4)
    previous = yaw
    for (const [i, j] of body.joints.entries()) {
      const thigh = at(j.Thigh).distanceTo(at(j.Calf))
      const calf = at(j.Calf).distanceTo(at(j.Foot))
      assert.ok(Math.abs(thigh - body.legs[i].thigh) < 1e-4)
      assert.ok(Math.abs(calf - body.legs[i].calf) < 1e-4)
      // Knees bend forward, never backwards.
      const hip = j.Thigh.position,
        foot = j.Foot.position
      const direction = new T.Vector3(0, 0, -1).applyAxisAngle(
        new T.Vector3(0, 1, 0),
        body.legs[i].yaw - body.group.children[0].rotation.y,
      )
      const knee = new T.Line3(hip, foot)
        .closestPointToPoint(j.Calf.position, true, new T.Vector3())
        .sub(j.Calf.position)
      assert.ok(knee.dot(direction) < 0)
    }
  }
})
test('A large turn ends with both feet on the floor under the hips', async (t) => {
  const body = createBody(await load(t))
  run(body, 0, 2.6, 0.3)
  run(body, 2.6, 2.6, 2)
  for (const [i, j] of body.joints.entries()) {
    assert.ok(Math.abs(at(j.Foot).y - 0.056) < 1e-6)
    assert.ok(Math.abs(body.legs[i].yaw - 2.6) < 0.17)
  }
})
test('Weapon recoil is visual, returns to rest and keeps the muzzle on screen', async (t) => {
  const avatar = createAvatar(await load(t))
  const renderer = { clearDepth() {}, render() {} } as unknown as T.WebGLRenderer
  const slide = avatar.gun.getObjectByName('Moving slide')!
  const flash = avatar.gun.getObjectByName('Muzzle flash')!
  avatar.draw(renderer, 1.8, 0, 0)
  const rest = avatar.hand.position.clone()
  assert.equal(flash.visible, false)
  avatar.draw(renderer, 1.8, -1.553, 1)
  assert.equal(flash.visible, true)
  assert.ok(slide.position.z > 0.02)
  avatar.draw(renderer, 1.8, 0, 0)
  assert.ok(avatar.hand.position.distanceTo(rest) < 1e-9)
  const muzzle = avatar.muzzlePoint()
  assert.ok(muzzle.x > 0 && muzzle.x < 1 && Math.abs(muzzle.y) < 1)
})
