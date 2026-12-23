import * as T from 'three'

// Soft irregular puff, so sprites do not look like discs.
function puff() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  if (!g) return null
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2,
      d = Math.sqrt(Math.random()) * 30,
      r = 14 + Math.random() * 18
    const x = 64 + Math.cos(a) * d,
      y = 64 + Math.sin(a) * d
    const fill = g.createRadialGradient(x, y, 0, x, y, r)
    fill.addColorStop(0, 'rgba(255,255,255,.26)')
    fill.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = fill
    g.fillRect(0, 0, 128, 128)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}

const COUNT = 48
// Powder smoke in view space. The pool is preallocated, like the other effects.
export function createSmoke(scene: T.Scene) {
  const map = puff()
  const puffs = Array.from({ length: COUNT }, () => {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({ map, color: '#d5d8dc', transparent: true, depthWrite: false }),
    )
    sprite.visible = false
    sprite.name = 'Smoke'
    scene.add(sprite)
    return { sprite, velocity: new T.Vector3(), age: 0, life: 0, from: 0, to: 0, alpha: 0, spin: 0 }
  })
  let next = 0
  function add(
    at: T.Vector3,
    velocity: T.Vector3,
    from: number,
    to: number,
    life: number,
    alpha: number,
  ) {
    const p = puffs[next++ % COUNT]
    p.sprite.position.copy(at)
    p.velocity.copy(velocity)
    Object.assign(p, { age: 0, life, from, to, alpha, spin: Math.random() * 1.6 - 0.8 })
    p.sprite.material.rotation = Math.random() * 6
  }
  const across = new T.Vector3(1, 0, 0),
    above = new T.Vector3(0, 1, 0)
  // The smoke stays in the world while the view turns.
  function turn(dx: number, dy: number) {
    for (const p of puffs) {
      if (p.age >= p.life) continue
      for (const v of [p.sprite.position, p.velocity])
        v.applyAxisAngle(above, T.MathUtils.degToRad(dx)).applyAxisAngle(
          across,
          T.MathUtils.degToRad(dy),
        )
    }
  }
  function update(dt: number) {
    for (const p of puffs) {
      p.age += dt
      p.sprite.visible = p.age < p.life
      if (!p.sprite.visible) continue
      const t = p.age / p.life
      // Air stops the gas quickly, then it only drifts up.
      p.velocity.multiplyScalar(Math.exp(-5 * dt))
      p.velocity.y += 0.16 * dt
      p.sprite.position.addScaledVector(p.velocity, dt)
      p.sprite.scale.setScalar(p.from + (p.to - p.from) * (1 - (1 - t) ** 5))
      p.sprite.material.opacity = p.alpha * Math.min(1, t * 20) * (1 - t) ** 1.6
      p.sprite.material.rotation += p.spin * dt
    }
  }
  function reset() {
    for (const p of puffs) p.age = p.life
  }
  return { add, turn, update, reset }
}
