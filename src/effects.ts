import * as T from 'three'

function radial(inner: string, outer: string, hole = false) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 31)
  fill.addColorStop(0, inner)
  if (hole) {
    fill.addColorStop(0.24, inner)
    fill.addColorStop(0.32, 'rgba(120,112,104,.55)')
  }
  fill.addColorStop(1, outer)
  g.fillStyle = fill
  g.fillRect(0, 0, 64, 64)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}

const SHARDS = 180
const HOLES = 28

// All pools are preallocated, so shooting never allocates GPU resources.
export function createEffects(scene: T.Scene) {
  const shards = new T.InstancedMesh(
    new T.TetrahedronGeometry(0.052),
    new T.MeshStandardMaterial({
      color: '#ff2a35',
      emissive: '#d3101c',
      emissiveIntensity: 1.1,
      roughness: 0.35,
    }),
    SHARDS,
  )
  shards.frustumCulled = false
  const holeShape = new T.PlaneGeometry(0.13, 0.13)
  const holeMaterial = new T.MeshBasicMaterial({
    map: radial('rgba(18,16,15,.95)', 'rgba(120,112,104,0)', true),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  const dustMap = radial('rgba(214,204,190,.8)', 'rgba(214,204,190,0)')
  const bits = Array.from({ length: SHARDS }, () => ({
    at: new T.Vector3(0, -9, 0),
    velocity: new T.Vector3(),
    spin: new T.Euler(),
    turn: new T.Vector3(),
    life: 0,
    size: 1,
  }))
  let nextBit = 0,
    nextHole = 0
  const holes = Array.from({ length: HOLES }, () => {
    const m = new T.Mesh(holeShape, holeMaterial)
    m.visible = false
    scene.add(m)
    return m
  })
  const dust = Array.from({ length: 10 }, () => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: dustMap, transparent: true, depthWrite: false }))
    s.visible = false
    scene.add(s)
    return { s, life: 0 }
  })
  let nextDust = 0
  const ring = new T.Mesh(
    new T.RingGeometry(0.88, 1, 48),
    new T.MeshBasicMaterial({
      color: '#ffd9a8',
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  ring.visible = false
  let ringLife = 0
  const tracer = new T.Mesh(
    new T.CylinderGeometry(0.006, 0.0025, 1, 6, 1, true).rotateX(Math.PI / 2),
    new T.MeshBasicMaterial({
      color: '#ffe2a0',
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  tracer.visible = false
  let tracerLife = 0
  scene.add(shards, ring, tracer)
  const matrix = new T.Matrix4(),
    q = new T.Quaternion(),
    scale = new T.Vector3()

  function trace(from: T.Vector3, to: T.Vector3) {
    tracer.position.addVectors(from, to).multiplyScalar(0.5)
    tracer.scale.set(1, 1, from.distanceTo(to))
    tracer.lookAt(to)
    tracerLife = 1
  }
  function shatter(at: T.Vector3, direction: T.Vector3) {
    for (let i = 0; i < 34; i++) {
      const b = bits[nextBit++ % SHARDS]
      b.at.randomDirection().multiplyScalar(0.24)
      b.velocity
        .copy(b.at)
        .multiplyScalar(9 + Math.random() * 8)
        .addScaledVector(direction, 2.4)
      b.at.add(at)
      b.turn.randomDirection().multiplyScalar(14)
      b.life = 0.75 + Math.random() * 0.4
      b.size = 0.45 + Math.random() * 1.15
    }
    ring.position.copy(at)
    ring.lookAt(0, 1.6, 0)
    ringLife = 1
  }
  function impact(at: T.Vector3, normal: T.Vector3) {
    const h = holes[nextHole++ % HOLES]
    h.position.copy(at).addScaledVector(normal, 0.006)
    h.lookAt(h.position.clone().add(normal))
    h.rotateZ(Math.random() * 6)
    h.visible = true
    const d = dust[nextDust++ % dust.length]
    d.s.position.copy(at).addScaledVector(normal, 0.09)
    d.life = 1
  }
  function update(dt: number) {
    let alive = false
    const flying = shards.visible || bits.some((b) => b.life > 0)
    if (flying)
      bits.forEach((b, i) => {
        if (b.life > 0) {
          alive = true
          b.life -= dt
          b.velocity.y -= 9.8 * dt
          b.at.addScaledVector(b.velocity, dt)
          if (b.at.y < 0.03) {
            b.at.y = 0.03
            b.velocity.y *= -0.32
            b.velocity.x *= 0.7
            b.velocity.z *= 0.7
          }
          b.spin.x += b.turn.x * dt
          b.spin.y += b.turn.y * dt
          b.spin.z += b.turn.z * dt
        }
        scale.setScalar(b.life > 0 ? b.size * Math.min(1, b.life * 3) : 0)
        shards.setMatrixAt(i, matrix.compose(b.at, q.setFromEuler(b.spin), scale))
      })
    shards.visible = alive
    if (alive) shards.instanceMatrix.needsUpdate = true
    ringLife = Math.max(0, ringLife - dt * 4)
    ring.visible = ringLife > 0
    ring.scale.setScalar(0.3 + (1 - ringLife) * 0.75)
    ring.material.opacity = ringLife * 0.8
    tracerLife = Math.max(0, tracerLife - dt * 14)
    tracer.visible = tracerLife > 0
    tracer.material.opacity = tracerLife * 0.6
    for (const d of dust) {
      d.life = Math.max(0, d.life - dt * 1.9)
      d.s.visible = d.life > 0
      d.s.scale.setScalar(0.16 + (1 - d.life) * 0.55)
      d.s.material.opacity = d.life * 0.5
      d.s.position.y += dt * 0.12
    }
  }
  function reset() {
    for (const h of holes) h.visible = false
    for (const b of bits) b.life = 0
    for (const d of dust) d.life = 0
    ringLife = tracerLife = 0
  }
  update(0)
  return { trace, shatter, impact, update, reset }
}
