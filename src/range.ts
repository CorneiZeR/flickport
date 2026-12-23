import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import * as T from 'three'
import viewUrl from './models/view.glb?url'
import rifleUrl from './models/rifle.glb?url'
import { sunDirection, yard } from './yard'
import { createAvatar } from './avatar'
import { createBody } from './body'
import { createEffects } from './effects'
import { clamp } from './model'

const radians = Math.PI / 180
const origin = new T.Vector3(0, 1.64, 0)
const radius = 0.32
const initial = [
  [-0.595, 0.094, 6.2],
  [-0.207, 0.319, 7.45],
  [0.223, 0.022, 5.9],
  [0.605, 0.244, 7.15],
]

export async function createRange(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.autoClear = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.92
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  // Scenery and targets are static between hits, so shadows render on demand.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const model = await loader.loadAsync(viewUrl).catch((cause) => {
    renderer.dispose()
    throw new Error('ViewModelLoadError', { cause })
  })
  const { scene, solids, dome } = yard()
  // Image-based light comes from the same sky the player sees.
  const pmrem = new T.PMREMGenerator(renderer)
  const surroundings = new T.Scene()
  surroundings.add(dome.clone())
  const environment = pmrem.fromScene(surroundings, 0.02, 0.1, 400).texture
  pmrem.dispose()
  scene.environment = environment
  scene.environmentIntensity = 0.42

  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const state = { yaw: 0, pitch: 0, kick: 0, flash: 0 }
  const camera = new T.PerspectiveCamera(70, 1, 0.04, 220)
  camera.position.copy(origin)
  const body = createBody(model.scene)
  scene.add(body.group)
  const avatar = createAvatar(model.scene, environment)
  const effects = createEffects(scene)
  // The rifle is a second file, so it never delays the start.
  const rifle = loader.loadAsync(rifleUrl).then((file) => {
    avatar.addRifle(file.scene)
    renderer.compile(avatar.scene, avatar.camera)
  })
  rifle.catch((error) => console.error('The rifle did not load', error))
  const sphere = new T.SphereGeometry(radius, 48, 32)
  const gloss = new T.MeshPhysicalMaterial({
    color: '#ff1420',
    roughness: 0.28,
    clearcoat: 0.7,
    clearcoatRoughness: 0.12,
    emissive: '#a50010',
    emissiveIntensity: 0.55,
  })
  const targets = initial.map(() => {
    const ball = new T.Mesh(sphere, gloss)
    ball.castShadow = true
    scene.add(ball)
    return { ball, age: 1 }
  })
  const up = new T.Vector3(0, 1, 0)
  function place(i: number, x: number, y: number, d: number, angle = 0) {
    targets[i].ball.position
      .set(x * d, Math.max(radius + 0.1, origin.y + y * d), -d)
      .applyAxisAngle(up, angle)
    renderer.shadowMap.needsUpdate = true
  }
  function reset() {
    Object.assign(state, { yaw: 0, pitch: 0, kick: 0, flash: 0 })
    initial.forEach(([x, y, d], i) => place(i, x, y, d))
    for (const t of targets) t.age = 1
    body.reset()
    effects.reset()
  }
  reset()
  function rotate(dx: number, dy: number) {
    state.yaw = (state.yaw - dx * radians) % (Math.PI * 2)
    state.pitch = clamp(state.pitch - dy * radians, -1.553, 1.553)
    avatar.push(dx, dy)
  }
  function orient() {
    camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
  }
  function relocate(i: number) {
    for (let n = 0; n < 16; n++) {
      place(
        i,
        Math.random() * 1.26 - 0.63,
        Math.tan(clamp(state.pitch, -0.12, 0.42)) + Math.random() * 0.49 - 0.13,
        4.8 + Math.random() * 1.4,
        state.yaw,
      )
      const dir = targets[i].ball.position.clone().sub(origin)
      if (targets.every((t, k) => k === i || dir.angleTo(t.ball.position.clone().sub(origin)) > 0.135))
        break
    }
    targets[i].age = 0
  }
  // Where the targets are relative to the crosshair, in degrees.
  function offsets() {
    return targets.map(({ ball }) => {
      const to = ball.position.clone().sub(origin)
      const distance = to.length()
      const across = Math.hypot(to.x, to.z)
      const yaw = state.yaw - Math.atan2(-to.x, -to.z)
      const turn = Math.atan2(Math.sin(yaw), Math.cos(yaw))
      return {
        x: turn / radians,
        y: (state.pitch - Math.atan2(to.y, across)) / radians,
        size: Math.asin(radius / distance) / radians,
      }
    })
  }
  const caster = new T.Raycaster()
  function shoot() {
    orient()
    const aim = camera.getWorldDirection(new T.Vector3())
    const ray = new T.Ray(origin, aim)
    let best = Infinity,
      index = -1
    targets.forEach(({ ball }, i) => {
      const distance = origin.distanceTo(ball.position)
      if (
        distance < best &&
        ray.distanceToPoint(ball.position) <= radius &&
        ray.direction.dot(ball.position.clone().sub(origin)) > 0
      ) {
        best = distance
        index = i
      }
    })
    state.kick = 1
    avatar.fire()
    const muzzle = avatar.muzzlePoint().clone()
    const from = new T.Vector3(muzzle.x, muzzle.y, 0.5).unproject(camera).sub(origin).normalize()
    from.multiplyScalar(0.95).add(origin)
    if (index !== -1) {
      const at = targets[index].ball.position.clone()
      effects.trace(from, at)
      effects.shatter(at, aim)
      state.flash = 1
      relocate(index)
      return true
    }
    caster.set(origin, aim)
    const [wall] = caster.intersectObjects(solids, false)
    if (wall?.face) {
      effects.impact(wall.point, wall.face.normal)
      effects.trace(from, wall.point)
    } else effects.trace(from, origin.clone().addScaledVector(aim, 90))
    return false
  }
  let w = 0,
    h = 0,
    quality = 1
  // Size of the rendered picture. Without it the picture follows the window.
  let resolution: { width: number; height: number } | null = null
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    const ratio = resolution ? 1 : Math.min(window.devicePixelRatio, 2)
    const { width, height } = resolution ?? { width: w, height: h }
    const x = Math.floor(width * ratio * quality),
      y = Math.floor(height * ratio * quality)
    // Setting the size clears the canvas, so an equal size is left alone.
    if (canvas.width !== x || canvas.height !== y) renderer.setSize(x, y, false)
  }
  function setResolution(width: number, height: number) {
    resolution = { width, height }
    resize()
  }
  // Lowers the internal resolution when the GPU cannot keep up.
  function setQuality(value: number) {
    const next = clamp(value, 0.5, 1)
    if (next === quality) return
    quality = next
    resize()
  }
  const sun = new T.Vector3()
  const spin = new T.Quaternion()
  // Vertical field of view in degrees. A 4:3 picture is stretched to the screen.
  function draw(fov: number, stretch: number, dt: number, aim = 0, scoped = false) {
    if (!w || !h) return
    camera.aspect = (w / h) * stretch
    camera.fov = fov
    camera.updateProjectionMatrix()
    orient()
    // A shot moves the view for a moment. The aim itself does not change.
    if (!calm.matches) {
      const shake = avatar.shake()
      camera.rotation.x += (shake.pitch * fov) / 60
      camera.rotation.z += shake.roll
    }
    for (const t of targets) {
      t.age = Math.min(1, t.age + dt * 7)
      // The hit volume keeps its full size, only the appearance is animated.
      t.ball.scale.setScalar(1 - (1 - t.age) ** 3)
    }
    body.update(state.yaw, dt)
    effects.update(dt)
    renderer.clear()
    renderer.render(scene, camera)
    sun.copy(sunDirection).applyQuaternion(spin.copy(camera.quaternion).invert())
    body.hideArm(avatar.held() === 'rifle')
    avatar.draw(renderer, camera.aspect, state.pitch, state.kick, dt, sun, aim, !scoped)
    state.kick = Math.max(0, state.kick - 7 * dt)
    state.flash = Math.max(0, state.flash - 6 * dt)
  }
  canvas.addEventListener('webglcontextrestored', () => (renderer.shadowMap.needsUpdate = true))
  return {
    rifle,
    draw,
    resize,
    shoot,
    relocate,
    rotate,
    offsets,
    camera,
    reset,
    setQuality,
    setResolution,
    state,
    body,
    avatar,
    scene,
    renderer,
  }
}
