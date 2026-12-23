import * as T from 'three'
import { Parts, type Vec } from './geometry'

function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Late afternoon sun, slightly behind the shooter on the left.
export const sunDirection = new T.Vector3(-20, 17, 9).normalize()
// Texture coordinates of the sun on the sky dome, both from 0 to 1.
const SUN_U = (Math.atan2(sunDirection.z, -sunDirection.x) / (2 * Math.PI) + 1) % 1
const SUN_V = Math.acos(sunDirection.y) / Math.PI

export function yard() {
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0xc4dbec, 0.0125)
  let seed = 106
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sky = paint(2048, 1024, (c) => {
    const g = c.createLinearGradient(0, 60, 0, 545)
    g.addColorStop(0, '#1f62b5')
    g.addColorStop(0.45, '#4c97dc')
    g.addColorStop(0.8, '#a4d0f1')
    g.addColorStop(1, '#f3efe2')
    c.fillStyle = g
    c.fillRect(0, 0, 2048, 1024)
    // The left and right edges meet on the dome, so shapes are repeated across them.
    const around = (shape: () => void) => {
      for (const shift of [-2048, 0, 2048]) {
        c.save()
        c.translate(shift, 0)
        shape()
        c.restore()
      }
    }
    // Haze around the sun. Its position matches the directional light.
    // It stays well below the zenith, where the texture narrows to a point.
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, 180)
    halo.addColorStop(0, 'rgba(255,253,242,1)')
    halo.addColorStop(0.065, 'rgba(255,250,232,.98)')
    halo.addColorStop(0.11, 'rgba(255,247,226,.55)')
    halo.addColorStop(0.3, 'rgba(255,247,230,.26)')
    halo.addColorStop(0.6, 'rgba(255,248,235,.08)')
    halo.addColorStop(1, 'rgba(255,248,235,0)')
    c.fillStyle = halo
    around(() => {
      c.translate(SUN_U * 2048, SUN_V * 1024)
      // Undo the horizontal stretch at this height, so the sun stays round.
      c.scale(1 / Math.sin(SUN_V * Math.PI), 1)
      c.fillRect(-180, -180, 360, 360)
    })
    // Mountain ridges, fading with distance.
    for (const [layer, tone] of ['#a9c1d4', '#8ba7bd', '#6d8a9e'].entries()) {
      c.fillStyle = tone
      c.beginPath()
      c.moveTo(0, 540)
      for (let x = 0; x <= 2048; x += 4) {
        const a = (x / 2048) * Math.PI * 2
        let y = 0
        for (let k = 1; k < 7; k++)
          y += Math.abs(Math.sin(a * k * 2.5 * (k % 2 ? 2 : 4) + k * 1.7 + layer * 2.1)) / (k + 0.4)
        c.lineTo(x, 520 - 6 - y * (25 - layer * 6))
      }
      c.lineTo(2048, 540)
      c.fill()
    }
    for (let i = 0; i < 74; i++) {
      const x = rnd() * 2048,
        y = 260 + rnd() * 220
      for (let j = 0; j < 28; j++) {
        c.fillStyle = 'rgba(255,255,255,.065)'
        const puff = [x + rnd() * 94, y - rnd() * 10, rnd() * 36, 2 + rnd() * 13] as const
        around(() => {
          c.beginPath()
          c.ellipse(...puff, 0, 0, 7)
          c.fill()
        })
      }
    }
  })
  const dome = new T.Mesh(
    new T.SphereGeometry(170, 48, 32),
    new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false, toneMapped: false }),
  )
  dome.name = 'Sky'
  scene.add(dome)
  const blocks = new Parts(),
    detail = new Parts()
  const concrete = paint(512, 512, (c) => {
    c.fillStyle = '#eeeeed'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 36000; i++) {
      c.fillStyle = 'rgba(64,58,50,' + rnd() * 0.18 + ')'
      c.fillRect(rnd() * 512, rnd() * 512, rnd() * 2, 1 + rnd() * 2)
    }
    for (let i = 0; i < 210; i++) {
      c.fillStyle = 'rgba(74,70,62,.027)'
      c.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 40, 30 + rnd() * 170)
    }
    c.strokeStyle = '#b8b8b6'
    c.lineWidth = 4
    c.strokeRect(0, 0, 512, 512)
    c.fillStyle = '#989896'
    for (const x of [36, 476])
      for (const y of [36, 476]) {
        c.beginPath()
        c.arc(x, y, 3, 0, 7)
        c.fill()
      }
  })
  concrete.wrapS = concrete.wrapT = T.RepeatWrapping
  function cement(color: string, pos: Vec, size: Vec) {
    const geo = new T.BoxGeometry(...size),
      uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      const side = Math.floor(i / 8)
      uv.setXY(
        i,
        uv.getX(i) * Math.ceil(size[side === 0 ? 2 : 0] / 2.8),
        uv.getY(i) * Math.ceil(size[side === 1 ? 2 : 1] / 2.8),
      )
    }
    blocks.add(geo, color, pos)
  }
  function sign(
    str: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: string,
    angle = 0,
  ) {
    const map = paint(512, 256, (c) => {
      c.font = '900 225px Arial, sans-serif'
      c.textAlign = 'center'
      c.fillStyle = color
      c.fillText(str, 256, 207, 490)
    })
    const decal = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.87, depthWrite: false }),
    )
    decal.position.set(x, y, z)
    decal.rotation.y = angle
    scene.add(decal)
  }
  const grey = '#cad0d1',
    steel = '#415263',
    dark = '#293642',
    blue = '#366094',
    yellow = '#edaf34'
  const box = detail.box.bind(detail),
    beam = detail.beam.bind(detail)
  // The slab is a separate mesh with a seamless large-scale texture.
  const slab = paint(1024, 1024, (c) => {
    c.fillStyle = '#a9aaa8'
    c.fillRect(0, 0, 1024, 1024)
    const blot = (x: number, y: number, size: number, tone: string) => {
      for (const ox of [-1024, 0, 1024])
        for (const oy of [-1024, 0, 1024]) {
          if (x + ox < -size || x + ox > 1024 + size || y + oy < -size || y + oy > 1024 + size) continue
          const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, size)
          g.addColorStop(0, tone)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          c.fillStyle = g
          c.fillRect(x + ox - size, y + oy - size, size * 2, size * 2)
        }
    }
    for (let i = 0; i < 90; i++)
      blot(
        rnd() * 1024,
        rnd() * 1024,
        40 + rnd() * 190,
        rnd() < 0.55 ? 'rgba(66,64,60,.10)' : 'rgba(226,224,216,.10)',
      )
    for (let i = 0; i < 4; i++) blot(rnd() * 1024, rnd() * 1024, 40 + rnd() * 60, 'rgba(40,38,38,.13)')
    for (let i = 0; i < 60000; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(48,45,42,.14)' : 'rgba(250,248,240,.12)'
      c.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 1.6, 1 + rnd() * 1.6)
    }
    c.lineCap = 'round'
    for (let i = 0; i < 3; i++) {
      let x = 120 + rnd() * 780,
        y = 120 + rnd() * 780,
        a = rnd() * 7
      c.strokeStyle = 'rgba(60,57,54,.34)'
      c.lineWidth = 1.3
      c.beginPath()
      c.moveTo(x, y)
      for (let k = 0; k < 16; k++) {
        a += rnd() * 1.1 - 0.55
        x += Math.cos(a) * 13
        y += Math.sin(a) * 13
        c.lineTo(x, y)
      }
      c.stroke()
    }
    // Expansion joints with a lit edge.
    c.fillStyle = 'rgba(38,38,39,.72)'
    c.fillRect(0, 0, 1024, 5)
    c.fillRect(0, 0, 5, 1024)
    c.fillStyle = 'rgba(255,255,250,.28)'
    c.fillRect(0, 5, 1024, 2)
    c.fillRect(5, 0, 2, 1024)
  })
  slab.wrapS = slab.wrapT = T.RepeatWrapping
  slab.repeat.set(44 / 3.6, 50 / 3.6)
  slab.offset.set(0.36, 0.2)
  slab.anisotropy = 12
  const floor = new T.Mesh(
    new T.PlaneGeometry(44, 50).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({ map: slab, bumpMap: slab, bumpScale: 1.1, roughness: 0.86 }),
  )
  floor.receiveShadow = true
  floor.name = 'Floor'
  scene.add(floor)
  // Soft occlusion where crates and walls meet the slab.
  const soft = paint(128, 128, (c) => {
    c.filter = 'blur(9px)'
    c.fillStyle = 'rgba(12,16,22,.85)'
    c.fillRect(24, 24, 80, 80)
  })
  const softMaterial = new T.MeshBasicMaterial({
    map: soft,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  })
  const occlude = (x: number, z: number, w: number, d: number) => {
    const m = new T.Mesh(new T.PlaneGeometry(w * 1.6, d * 1.6).rotateX(-Math.PI / 2), softMaterial)
    m.position.set(x, 0.006, z)
    scene.add(m)
  }
  // Raised perimeter and inset lanes.
  for (const s of [-1, 1]) {
    occlude(s * 14, 0, 2.6, 42)
    occlude(0, s * 19, 34, 2.6)
    cement(grey, [s * 14, 3, 0], [2, 6, 42])
    cement('#d2d3d0', [0, 2, s * 19], [30, 4, 2])
    box(blue, [0, 0.64, s * 17.96], [27, 1.28, 0.08])
    box(steel, [0, 4.05, s * 19], [29, 0.15, 2.2])
    box(blue, [s * 12.98, 1, 0], [0.1, 2, 38])
    box(steel, [s * 14, 6, 0], [2.25, 0.25, 40])
    for (let i = -16; i <= 16; i += 4) {
      box('#8d989e', [s * 12.9, 3, i], [0.3, 6, 0.22])
      beam(steel, [i, 4, s * 18.3], [i, 5.1, s * 18.3], 0.043)
    }
    for (const h of [4.5, 5.06]) beam(steel, [-13, h, s * 18.3], [13, h, s * 18.3], 0.035)
    for (const x of [3.7, 9.3]) {
      box('#efb02f', [s * x, 0.011, 0], [0.1, 0.02, 36])
      box('#e9e9df', [s * (x + 0.18), 0.011, 0], [0.055, 0.02, 36])
    }
    for (let i = -15; i <= 15; i += 3) box('#eceee5', [s * 2, 0.011, i], [0.085, 0.02, 1.36])
    // High bays flank the central opening.
    const x = s * 10.6,
      z = s < 0 ? -13 : -15.3,
      h = s < 0 ? 8.7 : 7.55
    cement('#ddddda', [x, h / 2, z], [6.7, h, 6])
    box(blue, [x, 1.28, z + 3.035], [6.75, 2.55, 0.09])
    box(blue, [x - s * 3.36, 1.28, z], [0.09, 2.55, 6])
    box(steel, [x, h + 0.01, z], [7.1, 0.24, 6.45])
    box(dark, [x, h - 0.28, z], [6.84, 0.22, 6.12])
    for (let j = -3; j <= 3; j++) {
      box('#465869', [x + j * 0.83, h - 1.23, z + 3.03], [0.77, 1.02, 0.08])
      box('#97b8c6', [x + j * 0.83, h - 1.16, z + 3.08], [0.68, 0.78, 0.045])
    }
    box('#697c86', [x, h - 1.89, z + 3.06], [6.8, 0.14, 0.25])
    sign(s === -1 ? '01' : '02', x - s * 1.14, 4.3, z + 3.09, 4.2, 3.1, '#344e66')
    box(yellow, [x - s * 3.15, 4, z + 3.04], [0.18, 2.65, 0.115])
    for (const j of [-3.23, 3.23]) box(steel, [x + j, 1.25, z + 3.11], [0.2, 2.5, 0.22])
    // Roof ductwork, floodlights and safety rails.
    box('#a5b1b8', [x + 0.5, h + 0.6, z], [2.4, 1.2, 1.6])
    for (let j = 0; j < 6; j++)
      box(steel, [x + 0.55, h + 0.32 + j * 0.12, z + 0.815], [1.84, 0.045, 0.02])
    const lx = s * 6.9
    beam(steel, [lx, 0, -17], [lx, 9.6, -17], 0.09)
    box(dark, [lx, 9.4, -17], [2.05, 0.86, 0.27])
    for (let j = -2; j <= 2; j++)
      for (const k of [9.22, 9.59]) box('#fdfbf1', [lx + j * 0.39, k, -16.84], [0.32, 0.29, 0.12])
  }
  // Observation booth
  cement('#bac6cf', [0.6, 4.5, -21], [8, 3.1, 5.5])
  box(steel, [0.6, 6.1, -21], [8.6, 0.24, 6.2])
  box(blue, [0.6, 4.5, -18.22], [8.1, 0.86, 0.2])
  for (let i = -3; i <= 4; i++) box('#3d515e', [i + 0.08, 5.34, -18.18], [0.94, 0.76, 0.14])
  box(steel, [0, 1.65, -17.88], [4.4, 3.3, 0.28])
  for (let i = 0; i < 15; i++) box('#89939b', [0, 0.11 + i * 0.205, -17.72], [4.08, 0.185, 0.07])
  for (const x of [-2.32, 2.32]) box(yellow, [x, 0.68, -17.79], [0.14, 1.36, 0.2])
  for (const z of [-17.2, 11]) {
    for (const x of [-5, 6]) {
      for (let i = 0; i < 3; i++)
        box('#e3e3da', [x + i * 0.42, 0.015, z], [0.18, 0.026, 1.24], [0, -0.55, 0])
    }
  }
  function crate(x: number, y: number, z: number, color: string) {
    if (y === 0) occlude(x, z, 2.4, 2.4)
    box(color, [x, y + 1, z], [2.08, 2, 2])
    for (const s of [-1, 1]) {
      box(steel, [x + s * 1, y + 1, z], [0.11, 2.08, 2.08])
      for (let i = -2; i <= 2; i++) {
        box(color, [x + i * 0.33, y + 1, z + s * 1.03], [0.2, 1.82, 0.095])
        box(color, [x + s * 1.085, y + 1, z + i * 0.34], [0.1, 1.8, 0.19])
      }
      box(steel, [x, y + 1 + s * 0.93, z], [2.2, 0.135, 2.22])
      box(yellow, [x + s * 0.91, y + 1.91, z + 1.12], [0.2, 0.135, 0.03])
    }
    box('#e2e0cd', [x - 0.54, y + 1.61, z + 1.1], [0.41, 0.2, 0.04])
  }
  for (const [x, z] of [
    [-8.6, -7.3],
    [8, -9.6],
    [-6.3, -13.6],
    [5.3, -15],
    [8, 6],
    [-7, 7],
    [3, 12],
    [-4, 13],
  ]) {
    crate(x, 0, z, blue)
    if (Math.abs(x) > 7) {
      crate(x, 2.04, z, '#7d8c93')
      crate(x - Math.sign(x) * 2.29, 0, z, '#71818c')
    }
  }
  // Distant trees, communications mast and cables
  for (let i = 0; i < 110; i++) {
    const a = i * 2.4,
      d = 25 + rnd() * 17
    const h = 4 + rnd() * 6,
      x = d * Math.cos(a),
      z = d * Math.sin(a)
    for (let j = 0; j < 3; j++)
      detail.add(new T.ConeGeometry(1.7 - j * 0.42, h * 0.55, 6), '#49665f', [
        x,
        h * (0.42 + 0.18 * j),
        z,
      ])
  }
  for (let i = 0; i < 10; i++) {
    const c = i % 3 ? '#c16c57' : '#fafafa',
      r = 1.27 - i * 0.104,
      y = i * 1.8
    for (const s of [-1, 1]) {
      beam(c, [4 + s * r, y, -30], [4 + s * (r - 0.104), y + 1.8, -30], 0.065)
      beam(c, [4 - s * r, y, -30], [4 + s * (r - 0.104), y + 1.8, -30], 0.035)
    }
  }
  beam(steel, [4, 17, -30], [4, 20, -30], 0.055)
  for (const j of [0, 1]) {
    for (let i = 0; i < 24; i++) {
      const point = (k: number): Vec => [-21 + 1.75 * k, 10 + j * 0.43 + Math.pow((k - 12) / 5, 2), -25]
      beam(dark, point(i), point(i + 1), 0.045, 5)
    }
  }
  const solids = [
    blocks.build(
      new T.MeshStandardMaterial({
        vertexColors: true,
        map: concrete,
        bumpMap: concrete,
        bumpScale: 0.8,
        roughness: 0.92,
      }),
    ),
    detail.build(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.12 })),
    floor,
  ]
  // A paper target on the gate gives the scope something to magnify.
  const paper = paint(1024, 1024, (c) => {
    c.fillStyle = '#e9e6da'
    c.fillRect(0, 0, 1024, 1024)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 3
    for (let i = 0; i < 9; i++) {
      const r = 470 - i * 52
      const dark = i > 3
      c.beginPath()
      c.arc(512, 512, r, 0, Math.PI * 2)
      c.fillStyle = i === 8 ? '#e0382c' : dark ? '#20242a' : '#f4f1e6'
      c.strokeStyle = dark ? '#c9ccd0' : '#353a42'
      c.fill()
      c.stroke()
      if (i === 8) continue
      c.fillStyle = dark ? '#e6e8ea' : '#2a2f36'
      c.font = '600 26px Arial'
      for (const [x, y] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ])
        c.fillText(String(i + 1), 512 + x * (r - 26), 512 + y * (r - 26))
    }
  })
  paper.anisotropy = 8
  const plate = new T.Mesh(
    new T.BoxGeometry(1.3, 1.3, 0.03),
    new T.MeshStandardMaterial({ map: paper, roughness: 0.9 }),
  )
  plate.position.set(0, 1.64, -17.655)
  plate.name = 'Paper target'
  solids.push(plate)
  scene.add(...solids)
  scene.add(new T.HemisphereLight('#cfe4ff', '#b7a68e', 0.75))
  const sun = new T.DirectionalLight('#ffe9c6', 3.5)
  sun.position.copy(sunDirection).multiplyScalar(28)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 0.1, far: 65 })
  sun.shadow.normalBias = 0.026
  sun.shadow.bias = -0.0002
  scene.add(sun)
  return { scene, solids, dome }
}
