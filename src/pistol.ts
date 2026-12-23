import * as T from 'three'
import { Parts } from './geometry.ts'

// Local origin at the base of the palm. The barrel points down -Z.
export function suppressedPistol(frame: T.Object3D, slide: T.Object3D) {
  const p = new Parts()
  const steel = '#383f48',
    graphite = '#20232a',
    dark = '#10131a',
    brushed = '#59606b'
  function barrel(c: string, z: number, length: number, r: number) {
    p.beam(c, [0, 0.06335, z], [0, 0.06335, z - length], r, 32)
  }
  // Suppressor jacket, collar and machined grooves.
  barrel(dark, -0.207, 0.035, 0.01)
  barrel(brushed, -0.222, 0.017, 0.0145)
  barrel(graphite, -0.231, 0.158, 0.019)
  barrel(steel, -0.25, 0.126, 0.0196)
  barrel(dark, -0.385, 0.009, 0.018)
  for (const z of [-0.23, -0.24, -0.248, -0.375, -0.382]) barrel(dark, z, 0.003, 0.0201)
  barrel('#8a9b70', -0.251, 0.002, 0.0198)
  for (let i = 0; i < 8; i++) barrel(graphite, -0.264 - i * 0.006, 0.002, 0.01975)
  for (let i = 0; i < 20; i++) {
    const a = (2 * Math.PI * i) / 20,
      x = 0.019 * Math.cos(a),
      y = 0.06335 + 0.019 * Math.sin(a)
    p.beam(steel, [x, y, -0.248], [x, y, -0.235], 0.001, 5)
  }
  const gun = p.build(
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.55 }),
  )
  gun.name = 'Suppressed pistol'
  const flash = new T.Mesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: '#fff1ab' }))
  flash.scale.set(0.008, 0.009, 0.022)
  flash.position.set(0, 0.06335, -0.407)
  flash.visible = false
  flash.name = 'Muzzle flash'
  gun.add(flash, frame, slide)
  return { gun, flash }
}
