import * as T from 'three'
import { SIGHT, suppressedPistol } from './pistol.ts'
import { createRecoil, type Kick } from './recoil.ts'
import { createSmoke } from './smoke.ts'

const damp = T.MathUtils.damp

function flashTexture() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  if (!g) return null
  g.translate(64, 64)
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, 62)
  glow.addColorStop(0, 'rgba(255,250,225,1)')
  glow.addColorStop(0.18, 'rgba(255,214,130,.85)')
  glow.addColorStop(0.45, 'rgba(255,140,50,.25)')
  glow.addColorStop(1, 'rgba(255,90,20,0)')
  g.fillStyle = glow
  g.fillRect(-64, -64, 128, 128)
  g.fillStyle = 'rgba(255,240,200,.8)'
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3)
    g.beginPath()
    g.moveTo(-4, 0)
    g.lineTo(0, -(34 + (i % 2) * 20))
    g.lineTo(4, 0)
    g.fill()
  }
  return new T.CanvasTexture(c)
}

export type Weapon = 'pistol' | 'rifle'
type Hold = {
  // Hand position and rotation from the hip, then with the sight on the view axis.
  hip: { at: [number, number, number]; turn: [number, number, number] }
  aim: [number, number, number]
  muzzle: [number, number, number]
  port: [number, number, number]
  // Recoil from the hip and with the sight on the eye.
  recoil: { hip: Kick; aim: Kick }
}
const holds: Record<Weapon, Hold> = {
  pistol: {
    hip: { at: [0.16, -0.134, -0.37], turn: [0.024, 0.087, 0.24] },
    aim: [0, -SIGHT, -0.25],
    muzzle: [0, 0.06335, -0.407],
    port: [0.016, 0.072, -0.06],
    recoil: {
      hip: {
        back: 0.034,
        up: 0.012,
        pitch: 0.17,
        yaw: 0.03,
        roll: 0.07,
        view: 0.004,
        tilt: 0.005,
        rate: 12,
      },
      aim: {
        back: 0.04,
        up: 0.004,
        pitch: 0.11,
        yaw: 0.009,
        roll: 0.025,
        view: 0.003,
        tilt: 0.004,
        rate: 13,
      },
    },
  },
  rifle: {
    hip: { at: [0.082, -0.173, -0.145], turn: [-0.015, 0.047, 0.1] },
    aim: [0, -0.15, -0.11],
    muzzle: [0, 0.085, -1.145],
    port: [0.04, 0.09, -0.2],
    recoil: {
      hip: {
        back: 0.075,
        up: 0.012,
        pitch: 0.085,
        yaw: 0.018,
        roll: 0.05,
        view: 0.022,
        tilt: 0.012,
        rate: 8,
      },
      aim: {
        back: 0.05,
        up: 0.006,
        pitch: 0.05,
        yaw: 0.008,
        roll: 0.03,
        view: 0.03,
        tilt: 0.01,
        rate: 8,
      },
    },
  },
}
// The weapon has its own depth range and a fixed field of view, as in most
// shooters. The body is part of the world, see body.ts.
export function createAvatar(model: T.Object3D, environment: T.Texture | null = null) {
  function part(name: string) {
    const node = model.getObjectByName(name)
    if (!node) throw new Error('Missing model part ' + name)
    return node
  }
  // Compressed models carry their own offset, so the moving part gets a clean parent.
  const slide = new T.Group()
  slide.name = 'Moving slide'
  slide.add(part('Slide'))
  const scene = new T.Scene()
  scene.environment = environment
  scene.environmentIntensity = 0.55
  const { gun, flash } = suppressedPistol(part('G2'), slide)
  const right = part('RightHand')
  const hand = new T.Group()
  hand.add(gun, right)
  // Added once its file has loaded, so the page starts with the pistol.
  let rifle: T.Group | null = null
  let early = false
  let weapon: Weapon = 'pistol'
  let wanted: Weapon = 'pistol'
  // 1 when the weapon is up, 0 when it is below the frame during a swap.
  let raised = 1
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: flashTexture(),
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  )
  glow.visible = false
  hand.add(glow)
  glow.position.set(...holds.pistol.muzzle)
  const key = new T.DirectionalLight('#fff0e2', 2.5)
  const rim = new T.DirectionalLight('#d8eaff', 0.9)
  rim.position.set(1, 2, -4)
  const burst = new T.PointLight('#ffb45e', 0, 1.2, 2)
  burst.position.set(0.12, -0.08, -0.85)
  scene.add(hand, key, rim, burst, new T.HemisphereLight('#eef5ff', '#c9ab98', 0.8))

  const recoil = createRecoil()
  const smoke = createSmoke(scene)
  // The barrel keeps smoking for a moment after a shot.
  let hot = 0,
    wisp = 0,
    aimed = 0
  const spot = new T.Vector3(),
    drift = new T.Vector3()
  function jet(x: number, y: number, z: number) {
    return drift.set(x, y, z).applyQuaternion(hand.quaternion)
  }
  function blast() {
    const rifle = weapon === 'rifle'
    // With the sight on the eye the smoke must not hide the target.
    const thin = 1 - 0.55 * aimed
    glow.getWorldPosition(spot)
    for (let i = 0; i < (rifle ? 7 : 4); i++) {
      const spread = () => (Math.random() - 0.5) * (rifle ? 0.5 : 0.22)
      smoke.add(
        spot,
        jet(spread(), spread() + 0.05, -(rifle ? 1.6 : 0.9) * Math.random()),
        rifle ? 0.05 : 0.025,
        (rifle ? 0.5 : 0.2) * (0.7 + Math.random() * 0.6),
        0.7 + Math.random() * 0.7,
        (rifle ? 0.65 : 0.55) * thin,
      )
    }
    // The muzzle brake of the rifle throws gas to both sides.
    if (rifle)
      for (const side of [-1, 1])
        for (let i = 0; i < 2; i++)
          smoke.add(spot, jet(side * (1.1 + i * 0.7), 0.1, 0.35), 0.04, 0.4, 0.6 + i * 0.2, 0.6)
    // A little gas leaves through the ejection port as well.
    spot.set(...holds[weapon].port).applyMatrix4(hand.matrixWorld)
    smoke.add(spot, jet(0.25, 0.22, 0.02), 0.012, rifle ? 0.09 : 0.06, 0.45, 0.3 * thin)
    hot = rifle ? 1.3 : 0.8
  }

  // Ejected cases fly in view space.
  const brass = new T.MeshStandardMaterial({ color: '#d9a441', metalness: 0.9, roughness: 0.28 })
  const caseShape = new T.CylinderGeometry(0.0046, 0.0048, 0.019, 12)
  const cases = Array.from({ length: 6 }, () => {
    const mesh = new T.Mesh(caseShape, brass)
    mesh.visible = false
    scene.add(mesh)
    return { mesh, velocity: new T.Vector3(), spin: new T.Vector3(), life: 0 }
  })
  let nextCase = 0

  const camera = new T.PerspectiveCamera(60, 1, 0.025, 4)
  const muzzle = new T.Vector3()
  const sway = { x: 0, y: 0, tx: 0, ty: 0 }
  let clock = 0,
    roll = 0

  function addRifle(source: T.Object3D) {
    const hands = ['RifleHand', 'LeftHand'].map((name) => source.getObjectByName(name))
    const body = source.getObjectByName('Rifle')
    if (!hands.every((o) => !!o) || !body) throw new Error('Missing rifle parts')
    // These hands have no textures of their own, they share the skin of the pistol hand.
    const skin = new Map<string, T.Material>()
    right.traverse((o) => {
      if (o instanceof T.Mesh) skin.set(o.material.name, o.material)
    })
    for (const o of hands)
      o.traverse((child) => {
        if (child instanceof T.Mesh) child.material = skin.get(child.material.name) ?? child.material
      })
    rifle = new T.Group()
    rifle.name = 'Rifle group'
    rifle.add(body, ...hands)
    rifle.visible = false
    hand.add(rifle)
    if (early) wanted = 'rifle'
  }
  function equip(next: Weapon) {
    // A press during loading is remembered, the rifle appears as soon as it can.
    if (next === 'rifle' && !rifle) {
      early = !early
      return false
    }
    wanted = next
    return true
  }
  function swap(dt: number) {
    raised = T.MathUtils.clamp(raised + (weapon === wanted ? dt : -dt) * 6, 0, 1)
    if (raised === 0 && weapon !== wanted) take()
  }
  function take() {
    weapon = wanted
    gun.visible = right.visible = weapon === 'pistol'
    if (rifle) rifle.visible = weapon === 'rifle'
    glow.position.set(...holds[weapon].muzzle)
    recoil.reset()
    hot = 0
  }

  function push(dx: number, dy: number) {
    smoke.turn(dx, dy)
    sway.tx = T.MathUtils.clamp(sway.tx + dx * 0.0011, -0.055, 0.055)
    sway.ty = T.MathUtils.clamp(sway.ty + dy * 0.0011, -0.04, 0.04)
  }
  function fire() {
    roll = Math.random() * Math.PI
    const c = cases[nextCase++ % cases.length]
    hand.updateWorldMatrix(true, true)
    recoil.fire(holds[weapon].recoil[aimed > 0.5 ? 'aim' : 'hip'])
    blast()
    c.mesh.position.set(...holds[weapon].port).applyMatrix4(hand.matrixWorld)
    c.mesh.scale.setScalar(weapon === 'rifle' ? 2.6 : 1)
    c.mesh.rotation.set(Math.PI / 2, 0, 0)
    c.velocity.set(0.75 + Math.random() * 0.35, 0.95 + Math.random() * 0.35, 0.12 + Math.random() * 0.2)
    c.spin.set(Math.random() * 24 - 12, Math.random() * 20, 16 + Math.random() * 14)
    c.life = 0.7
    c.mesh.visible = true
  }
  function pose(aspect: number, pitch: number, kick: number, dt: number, aim: number) {
    clock += dt
    swap(dt)
    aimed = aim
    recoil.update(dt)
    const hold = holds[weapon]
    const free = 1 - aim
    sway.tx = damp(sway.tx, 0, 11, dt)
    sway.ty = damp(sway.ty, 0, 11, dt)
    sway.x = damp(sway.x, sway.tx, 20, dt)
    sway.y = damp(sway.y, sway.ty, 20, dt)
    const down = T.MathUtils.smoothstep(-pitch, 0.52, 1.52)
    camera.aspect = aspect
    const tangent = T.MathUtils.clamp(0.86 / aspect, 0.42, 0.9)
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(tangent))
    camera.updateProjectionMatrix()
    const width = Math.min(1, (tangent * aspect) / 0.78)
    const { at, turn } = hold.hip
    const depth = 0.08 * (1 - width) - at[2]
    const lowered = (1 - raised) ** 2
    const breath = Math.sin(clock * 1.5)
    // Sway and breathing nearly stop with the sight on the eye.
    const loose = 0.12 + 0.88 * free
    hand.rotation.set(
      turn[0] * free + recoil.get('pitch') - sway.y * 0.9 * loose - lowered * 0.9,
      (turn[1] + down * 0.08) * width * free + sway.x * 1.1 * loose + recoil.get('yaw'),
      (turn[2] - 0.06 * down) * free + sway.x * 0.8 * loose + recoil.get('roll'),
      'YXZ',
    )
    hand.position.set(
      T.MathUtils.lerp((at[0] + 0.087 * down) * width, hold.aim[0], aim) +
        (Math.sin(clock * 0.75) * 0.0012 - sway.x * 0.2) * loose,
      T.MathUtils.lerp(at[1] + 0.034 * down, hold.aim[1], aim) +
        (sway.y * 0.2 + breath * 0.0014) * loose +
        recoil.get('up') -
        lowered * 0.42,
      T.MathUtils.lerp(-depth, hold.aim[2], aim) + recoil.get('back'),
    )
    // The slide opens fast and returns before the muzzle has settled.
    slide.position.z = 0.024 * T.MathUtils.smoothstep(kick, 0.35, 0.8)
    glow.visible = kick > 0.8
    flash.visible = glow.visible && weapon === 'pistol'
    glow.scale.setScalar((0.07 + 0.05 * Math.random()) * (weapon === 'rifle' ? 2.4 : 1))
    glow.material.rotation = roll
    burst.intensity = glow.visible ? 0.9 : 0
    if (hot > 0) {
      hot -= dt
      wisp -= dt
      if (wisp <= 0) {
        wisp = 0.05
        hand.updateWorldMatrix(true, true)
        glow.getWorldPosition(spot)
        drift.set((Math.random() - 0.5) * 0.03, 0.09, 0)
        smoke.add(spot, drift, 0.01, 0.055, 0.7, 0.4 * Math.min(1, hot * 1.6) * (1 - 0.5 * aim))
      }
    }
    smoke.update(dt)
    for (const c of cases) {
      if (c.life <= 0) continue
      c.life -= dt
      c.velocity.y -= 5.2 * dt
      c.mesh.position.addScaledVector(c.velocity, dt)
      c.mesh.rotation.x += c.spin.x * dt
      c.mesh.rotation.y += c.spin.y * dt
      c.mesh.rotation.z += c.spin.z * dt
      c.mesh.visible = c.life > 0
    }
  }
  function draw(
    renderer: T.WebGLRenderer,
    aspect: number,
    pitch: number,
    kick: number,
    dt = 0,
    sun?: T.Vector3,
    aim = 0,
    visible = true,
  ) {
    pose(aspect, pitch, kick, dt, aim)
    // Behind the eyepiece of a scope there is nothing to draw.
    if (!visible) return
    if (sun) key.position.copy(sun)
    renderer.clearDepth()
    renderer.render(scene, camera)
  }
  // Muzzle position in normalized device coordinates, for tracers in the world pass.
  function muzzlePoint() {
    glow.updateWorldMatrix(true, false)
    return glow.getWorldPosition(muzzle).project(camera)
  }
  return {
    draw,
    push,
    fire,
    muzzlePoint,
    addRifle,
    equip,
    // The weapon in hand. False while it is being swapped.
    // Finishes a swap at once, for example when a test starts.
    settle() {
      take()
      smoke.reset()
      raised = 1
    },
    // Movement of the view after a shot, in radians.
    shake: () => ({ pitch: recoil.get('view'), roll: recoil.get('tilt') }),
    ready: () => weapon === wanted && raised === 1,
    weapon: () => wanted,
    held: () => weapon,
    gun,
    hand,
    scene,
    camera,
  }
}
