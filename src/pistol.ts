import * as T from 'three'
import { Parts } from './geometry.ts'

// Height of the line over the tops of the sights.
export const SIGHT = 0.0843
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
  barrel(brushed, -0.222, 0.017, 0.0128)
  barrel(graphite, -0.231, 0.158, 0.0157)
  barrel(steel, -0.25, 0.126, 0.0163)
  barrel(dark, -0.385, 0.009, 0.0148)
  for (const z of [-0.23, -0.24, -0.248, -0.375, -0.382]) barrel(dark, z, 0.003, 0.0167)
  barrel('#8a9b70', -0.251, 0.002, 0.0165)
  for (let i = 0; i < 8; i++) barrel(graphite, -0.264 - i * 0.006, 0.002, 0.01645)
  for (let i = 0; i < 20; i++) {
    const a = (2 * Math.PI * i) / 20,
      x = 0.0157 * Math.cos(a),
      y = 0.06335 + 0.0157 * Math.sin(a)
    p.beam(steel, [x, y, -0.248], [x, y, -0.235], 0.001, 5)
  }
  const gun = p.build(
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.55 }),
  )
  gun.name = 'Suppressed pistol'
  // Raised sights look over the suppressor. All three dots meet at SIGHT.
  const black = '#14171c'
  p.box(black, [0, 0.079, -0.215], [0.0036, 0.0105, 0.009])
  p.box(black, [0, 0.0762, -0.0625], [0.0172, 0.0055, 0.008])
  for (const x of [-0.0056, 0.0056]) {
    p.box(black, [x, 0.0815, -0.0625], [0.006, 0.0056, 0.008])
    p.beam('#d9ff70', [x, SIGHT - 0.0018, -0.0583], [x, SIGHT - 0.0018, -0.0586], 0.0009, 14)
  }
  p.beam('#d9ff70', [0, SIGHT - 0.0018, -0.2103], [0, SIGHT - 0.0018, -0.2106], 0.0012, 14)
  const sights = p.build(
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.2 }),
  )
  const flash = new T.Mesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: '#fff1ab' }))
  flash.scale.set(0.008, 0.009, 0.022)
  flash.position.set(0, 0.06335, -0.407)
  flash.visible = false
  flash.name = 'Muzzle flash'
  gun.add(flash, frame, slide, sights)
  // The sights travel with the slide.
  gun.updateWorldMatrix(true, true)
  slide.attach(sights)
  return { gun, flash }
}
