// Weapon recoil as damped springs. A shot adds speed, the springs bring the weapon back,
// so quick shots stack up and every shot looks a little different. Visual only.
type Spring = { value: number; speed: number; rate: number; damping: number }
export type Kick = {
  // Peak movement of one shot: metres back and up, radians for the turns.
  back: number
  up: number
  pitch: number
  yaw: number
  roll: number
  // Peak movement of the view.
  view: number
  tilt: number
  // How quickly the weapon returns, in radians per second of the spring.
  rate: number
}
const names = ['back', 'up', 'pitch', 'yaw', 'roll', 'view', 'tilt'] as const
type Name = (typeof names)[number]

// Peak of a spring with this damping after a unit push, times its rate.
const peak = (damping: number) => {
  const free = Math.sqrt(1 - damping * damping)
  return Math.exp((-damping * Math.atan2(free, damping)) / free)
}

export function createRecoil() {
  const make = (): Spring => ({ value: 0, speed: 0, rate: 14, damping: 0.72 })
  const springs = Object.fromEntries(names.map((n) => [n, make()])) as Record<Name, Spring>

  function fire(kick: Kick, random = Math.random) {
    const push = (name: Name, to: number, rate: number, damping = 0.72) => {
      const s = springs[name]
      s.rate = rate
      s.damping = damping
      // Shots in a row add up to about two and a half times one shot at most.
      const limit = (2.5 * Math.abs(to) * rate) / peak(damping)
      s.speed = Math.max(-limit, Math.min(limit, s.speed + (to * rate) / peak(damping)))
    }
    const side = random() < 0.35 ? -1 : 1
    const vary = () => 0.85 + random() * 0.3
    // The weapon is thrown back first and the muzzle climbs a moment later.
    push('back', kick.back * vary(), kick.rate * 1.7, 0.8)
    push('up', kick.up * vary(), kick.rate)
    push('pitch', kick.pitch * vary(), kick.rate * 1.15)
    push('yaw', -side * kick.yaw * (0.4 + random() * 0.8), kick.rate * 0.9, 0.6)
    push('roll', -side * kick.roll * (0.5 + random() * 0.7), kick.rate, 0.5)
    push('view', kick.view * vary(), kick.rate * 1.2, 0.85)
    push('tilt', side * kick.tilt * vary(), kick.rate * 1.3, 0.45)
  }
  function update(dt: number) {
    const steps = Math.ceil(dt / 0.004)
    const h = dt / steps
    for (const name of names) {
      const s = springs[name]
      for (let i = 0; i < steps; i++) {
        s.speed -= (s.rate * s.rate * s.value + 2 * s.damping * s.rate * s.speed) * h
        s.value += s.speed * h
      }
    }
  }
  function reset() {
    for (const name of names) springs[name].value = springs[name].speed = 0
  }
  return { fire, update, reset, get: (name: Name) => springs[name].value }
}
