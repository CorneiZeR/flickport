import * as T from 'three'

// First-person body standing in the world. The torso follows the view, the feet
// keep their world position and step only when the hips have turned far enough.
const ANKLE = 0.056
const TURN = 0.62 // Hip turn that triggers a step while the view is moving, radians.
const SETTLE = 0.16 // Remaining turn corrected once the view is still.
const LIMIT = 1.2 // A leg never twists further than this.
const FORWARD = new T.Vector3(0, 0, -1)
const UP = new T.Vector3(0, 1, 0)

export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const smooth = (t: number) => t * t * (3 - 2 * t)

function basis(direction: T.Vector3, pole: T.Vector3) {
  const y = direction.clone().normalize()
  const x = new T.Vector3().crossVectors(y, pole).normalize()
  const z = new T.Vector3().crossVectors(x, y)
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
}

type Leg = {
  hip: T.Vector3
  home: T.Vector3
  out: number
  thigh: number
  calf: number
  restThigh: T.Quaternion
  restCalf: T.Quaternion
  joints: Record<'Thigh' | 'Knee' | 'Calf' | 'Foot', T.Object3D>
  print: T.Mesh
  yaw: number
  from: number
  time: number
  length: number
}

function footprint() {
  const plane = new T.PlaneGeometry(0.3, 0.44, 16, 24).rotateX(-Math.PI / 2)
  const pos = plane.attributes.position
  const colors: number[] = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / 0.066,
      z = pos.getZ(i) / 0.15
    colors.push(0.05, 0.045, 0.045, 0.62 * Math.exp(-x * x - z ** 4))
  }
  return plane.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
}

export function createBody(model: T.Object3D) {
  const root = new T.Group()
  root.name = 'Body root'
  const part = (name: string) => {
    const node = model.getObjectByName(name)
    if (!node) throw new Error('Missing model part ' + name)
    return node
  }
  const mesh = part('Body')
  // The hanging arm disappears while both hands hold the rifle.
  const arm = part('LeftArm')
  const torso = part('Torso')
  for (const o of [mesh, arm]) o.traverse((child) => (child.frustumCulled = false))
  root.add(mesh, arm, torso)
  const shape = footprint()
  const legs = (['L', 'R'] as const).map((side): Leg => {
    const joint = (name: string) => part(side + '_' + name)
    const joints = {
      Thigh: joint('Thigh'),
      Knee: joint('Knee'),
      Calf: joint('Calf'),
      Foot: joint('Foot'),
    }
    const hip = joints.Thigh.position.clone()
    const knee = joints.Calf.position.clone()
    const ankle = joints.Foot.position.clone()
    root.add(...Object.values(joints))
    const print = new T.Mesh(
      shape,
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    )
    const left = side === 'L'
    return {
      hip,
      // Shooting stance: left foot leads, right foot is back and turned out.
      home: left ? new T.Vector3(-0.115, ANKLE, 0.08) : new T.Vector3(0.14, ANKLE, 0.21),
      out: left ? 0.1 : -0.34,
      thigh: hip.distanceTo(knee),
      calf: knee.distanceTo(ankle),
      restThigh: basis(knee.clone().sub(hip), FORWARD).invert(),
      restCalf: basis(ankle.clone().sub(knee), FORWARD).invert(),
      joints,
      print,
      yaw: 0,
      from: 0,
      time: 1,
      length: 0.24,
    }
  })
  // Footprints stay in the world, outside the turning root.
  const group = new T.Group()
  group.add(root, ...legs.map((l) => l.print))
  let last = 0,
    still = 0,
    clock = 0

  const ankle = new T.Vector3(),
    pole = new T.Vector3(),
    reach = new T.Vector3(),
    knee = new T.Vector3(),
    side = new T.Vector3()

  function solve(leg: Leg, lift: number) {
    const relative = wrap(leg.yaw - root.rotation.y)
    ankle.copy(leg.home).applyAxisAngle(UP, relative)
    ankle.y += lift * 0.075 - root.position.y
    const heading = relative + leg.out
    pole.copy(FORWARD).applyAxisAngle(UP, relative * 0.5 + leg.out * 0.8)
    // Two-bone IK. Bone lengths are never scaled.
    reach.subVectors(ankle, leg.hip)
    const span = Math.min(reach.length(), (leg.thigh + leg.calf) * 0.9995)
    reach.normalize()
    side.copy(pole).addScaledVector(reach, -pole.dot(reach)).normalize()
    const along = (leg.thigh ** 2 - leg.calf ** 2 + span * span) / (2 * span)
    const bend = Math.sqrt(Math.max(0, leg.thigh ** 2 - along * along))
    knee.copy(leg.hip).addScaledVector(reach, along).addScaledVector(side, bend)
    const { Thigh, Knee, Calf, Foot } = leg.joints
    Thigh.quaternion.copy(basis(knee.clone().sub(leg.hip), pole)).multiply(leg.restThigh)
    Calf.position.copy(knee)
    Calf.quaternion.copy(basis(ankle.clone().sub(knee), pole)).multiply(leg.restCalf)
    Knee.position.copy(knee)
    Knee.quaternion.slerpQuaternions(Thigh.quaternion, Calf.quaternion, 0.5)
    Foot.position.copy(ankle)
    Foot.rotation.set(-0.42 * lift, heading, 0, 'YXZ')
    const world = leg.home.clone().add(new T.Vector3(0, 0, -0.05).applyAxisAngle(UP, leg.out))
    leg.print.position.copy(world.applyAxisAngle(UP, leg.yaw)).setY(0.004)
    leg.print.rotation.y = leg.yaw + leg.out
    ;(leg.print.material as T.MeshBasicMaterial).opacity = 1 - 0.75 * lift
  }

  function sink(leg: Leg) {
    ankle.copy(leg.home).applyAxisAngle(UP, leg.yaw - root.rotation.y)
    const flat = Math.hypot(ankle.x - leg.hip.x, ankle.z - leg.hip.z)
    const length = (leg.thigh + leg.calf) * 0.993
    return ANKLE + Math.sqrt(Math.max(0, length ** 2 - flat ** 2)) - leg.hip.y
  }
  function step(leg: Leg, speed: number) {
    leg.from = leg.yaw
    leg.time = 0
    leg.length = T.MathUtils.clamp(0.3 - Math.abs(speed) * 0.03, 0.12, 0.3)
  }

  function update(yaw: number, dt: number) {
    const speed = dt > 0 ? wrap(yaw - last) / dt : 0
    last = yaw
    clock += dt
    still = Math.abs(speed) < 0.25 ? still + dt : 0
    root.rotation.y = yaw
    const error = legs.map((l) => wrap(yaw - l.yaw))
    if (legs.every((l) => l.time >= 1)) {
      // The foot on the side of the turn leads.
      const lead = error[0] + error[1] > 0 ? 0 : 1
      const order = [lead, 1 - lead].sort((a, b) => {
        const gap = Math.abs(error[b]) - Math.abs(error[a])
        return Math.abs(gap) > 0.1 ? gap : 0
      })
      const allowed = still > 0.28 ? SETTLE : TURN
      if (Math.abs(error[order[0]]) > allowed) step(legs[order[0]], speed)
    }
    const lifts = legs.map((leg) => {
      let lift = 0
      if (leg.time < 1) {
        leg.time = Math.min(1, leg.time + dt / leg.length)
        // Land slightly ahead of a continuing turn.
        const target = yaw + T.MathUtils.clamp(speed * 0.08, -0.3, 0.3)
        leg.yaw = leg.from + wrap(target - leg.from) * smooth(leg.time)
        lift = Math.sin(Math.PI * leg.time)
      }
      // During a flick the legs are carried with the hips instead of twisting.
      const twist = wrap(yaw - leg.yaw)
      if (Math.abs(twist) > LIMIT) {
        leg.yaw = yaw - Math.sign(twist) * LIMIT
        lift = Math.max(lift, 0.35)
      }
      return lift
    })
    // The pelvis sinks by the exact amount both planted feet need to stay down.
    root.position.y = Math.min(0, ...legs.map(sink))
    legs.forEach((leg, i) => solve(leg, lifts[i]))
    torso.position.y = torsoY + Math.sin(clock * 1.5) * 0.0012
  }
  const torsoY = torso.position.y
  function reset(yaw = 0) {
    last = yaw
    still = 0
    for (const l of legs) Object.assign(l, { yaw, from: yaw, time: 1 })
    update(yaw, 0)
  }
  reset()
  const hideArm = (hidden: boolean) => (arm.visible = !hidden)
  return { group, update, reset, hideArm, legs, joints: legs.map((l) => l.joints) }
}
