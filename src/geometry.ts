import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type Vec = [number, number, number]
export class Parts {
  items: T.BufferGeometry[] = []
  add(geo: T.BufferGeometry, color: string, pos: Vec, rot: Vec = [0, 0, 0]) {
    const g = geo.index ? geo.toNonIndexed() : geo
    g.rotateX(rot[0])
    g.rotateY(rot[1])
    g.rotateZ(rot[2])
    g.translate(...pos)
    const rgb = new T.Color(color)
    const count = g.getAttribute('position').count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) rgb.toArray(colors, 3 * i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    this.items.push(g)
  }
  box(c: string, pos: Vec, d: Vec, rot: Vec = [0, 0, 0], bevel = 0) {
    this.add(bevel ? new RoundedBoxGeometry(...d, 1, bevel) : new T.BoxGeometry(...d), c, pos, rot)
  }
  beam(c: string, a: Vec, b: Vec, r: number, n = 8) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a))
    const g = new T.CylinderGeometry(r, r, dir.length(), n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()))
    this.add(g, c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2])
  }
  build(mat: T.Material) {
    const m = new T.Mesh(mergeGeometries(this.items), mat)
    m.receiveShadow = m.castShadow = true
    this.items = []
    return m
  }
}
