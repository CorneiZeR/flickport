// Light aim assist for controllers, modelled on Call of Duty multiplayer but weaker.
// Angles are degrees: x to the right, y down, both measured from the crosshair.
export type Target = { x: number; y: number; size: number }
type Point = { x: number; y: number }

// Share of the stick speed lost on a target. Call of Duty takes 0.6 from the hip and 0.5 with a sight.
const slowdown = { hip: 0.18, sight: 0.28 }
// Pull towards the center as a share of the stick speed, so it never moves on its own.
const pull = { hip: 0.06, sight: 0.12 }
// One small correction when the sight goes up.
const snap = { reach: 3, share: 0.3, limit: 0.8, time: 0.16 }

export function createAssist() {
  let sighted = false
  let left = 0
  let step: Point = { x: 0, y: 0 }

  const closest = (targets: Target[]) =>
    targets
      .map((t) => ({ ...t, distance: Math.hypot(t.x, t.y) }))
      .sort((a, b) => a.distance - a.size - (b.distance - b.size))[0]

  // Rotation for this frame. `turn` is the stick speed in degrees per second,
  // `margin` is how far around a target the assist fades out.
  function move(targets: Target[], turn: Point, margin: number, sight: boolean, dt: number): Point {
    const target = closest(targets)
    if (sight && !sighted) {
      left = 0
      if (target && target.distance > target.size * 0.3 && target.distance < target.size + snap.reach) {
        const share = Math.min(snap.share, snap.limit / target.distance)
        step = { x: target.x * share, y: target.y * share }
        left = 1
      }
    }
    if (!sight) left = 0
    sighted = sight

    let x = turn.x * dt,
      y = turn.y * dt
    const speed = Math.hypot(x, y)
    if (target && speed) {
      const outside = Math.min(1, Math.max(0, (target.distance - target.size) / margin))
      const near = 1 - outside * outside * (3 - 2 * outside)
      const keep = 1 - near * (sight ? slowdown.sight : slowdown.hip)
      x *= keep
      y *= keep
      if (target.distance) {
        const depth = Math.min(1, target.distance / target.size)
        const by = Math.min(target.distance, near * depth * speed * (sight ? pull.sight : pull.hip))
        x += (target.x / target.distance) * by
        y += (target.y / target.distance) * by
      }
    }
    if (left > 0) {
      const part = Math.min(left, dt / snap.time)
      left -= part
      x += step.x * part
      y += step.y * part
    }
    return { x, y }
  }
  return { move }
}
