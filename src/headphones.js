import * as THREE from 'three'

const TAU = Math.PI * 2
const W = 0.62 // half depth of an ear cup
const H = 0.8 // half height of an ear cup
let detail = 1 // surface detail, halved when there is no graphics card

// Builds a smooth surface from point(u, v) and flips it if it faces inwards.
function surface(rows, cols, point, closedU = false) {
  const pos = [], uv = [], index = []
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c <= cols; c++) {
      pos.push(...point(r / rows, c / cols))
      uv.push(c / cols, r / rows)
    }
  const n = cols + 1
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const a = r * n + c
      index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n)
    }
  let volume = 0
  const p = (i) => new THREE.Vector3().fromArray(pos, i * 3)
  for (let i = 0; i < index.length; i += 3) volume += p(index[i]).dot(p(index[i + 1]).cross(p(index[i + 2])))
  if (volume < 0) index.reverse()

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  // Average the normals where the surface meets itself, so no seam shows.
  const N = geo.attributes.normal
  const weld = (a, b) => {
    const v = new THREE.Vector3().fromBufferAttribute(N, a).add(new THREE.Vector3().fromBufferAttribute(N, b)).normalize()
    N.setXYZ(a, v.x, v.y, v.z)
    N.setXYZ(b, v.x, v.y, v.z)
  }
  for (let r = 0; r <= rows; r++) weld(r * n, r * n + cols)
  if (closedU) for (let c = 0; c <= cols; c++) weld(c, rows * n + c)
  return geo
}

const spow = (v, e) => Math.sign(v) * Math.abs(v) ** e

// Sweeps a profile of [x, inset, scale] points around the cup's oval outline.
function oval(profile, closed = false) {
  return surface(profile.length - 1, 96 * detail, (u, v) => {
    const [x, inset, scale = 1] = profile[Math.round(u * (profile.length - 1))]
    const a = v * TAU
    return [x, (H - inset) * scale * spow(Math.sin(a), 0.84), (W - inset) * scale * spow(Math.cos(a), 0.84)]
  }, closed)
}

const loop = (cx, cInset, rx, rInset, power = 1, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * TAU
    return [cx + rx * spow(Math.cos(a), power), cInset + rInset * spow(Math.sin(a), power)]
  })

function shellProfile() {
  const pts = [[0.04, 0.07], [0.015, 0.06], [0.01, 0.045], [0.012, 0.025], [0.03, 0.008], [0.06, 0], [0.15, 0], [0.24, 0]]
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2)
    pts.push([0.24 + 0.17 * Math.sin(a), 0.17 * (1 - Math.cos(a))])
  }
  for (const s of [0.96, 0.9, 0.84, 0.8, 0.785, 0.775, 0.765, 0.755, 0.74, 0.7, 0.6, 0.45, 0.3, 0.15, 0]) {
    const groove = s < 0.78 && s > 0.75 ? 0.02 : 0
    pts.push([0.41 + 0.05 * (1 - s * s) - groove, 0.17, s])
  }
  return pts
}

// A strap along the headband arch: width runs front to back, thickness follows the arch normal.
function strap(from, to, offset, width, thick, power) {
  const R = 1.16
  const arch = (t) => [R * spow(Math.cos(t), 0.9), 0.12 + 1.3 * Math.max(0, Math.sin(t)) ** 0.9]
  return surface(90 * detail, 36 * detail, (u, v) => {
    const t = Math.PI * (from + (to - from) * u)
    const [x, y] = arch(t)
    const [x0, y0] = arch(Math.max(0.001, t - 0.02)), [x1, y1] = arch(Math.min(Math.PI - 0.001, t + 0.02))
    const len = Math.hypot(x1 - x0, y1 - y0)
    const nx = (y1 - y0) / len, ny = -(x1 - x0) / len
    const cap = Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1) ** 14))
    const a = v * TAU
    const n = offset + thick * cap * spow(Math.sin(a), power)
    return [x + nx * n, y + ny * n, width(Math.sin(t)) * cap * spow(Math.cos(a), power)]
  })
}

function knit() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.fillStyle = '#777'
  g.fillRect(0, 0, 64, 64)
  g.lineWidth = 5
  for (let y = -16; y < 80; y += 16)
    for (let x = 0; x < 64; x += 16) {
      g.strokeStyle = '#ddd'
      g.beginPath()
      g.moveTo(x + 2, y)
      g.lineTo(x + 8, y + 11)
      g.lineTo(x + 14, y)
      g.stroke()
    }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(46, 12)
  t.anisotropy = 4
  return t
}

export function createHeadphones(simple) {
  detail = simple ? 0.5 : 1
  const shell = simple
    ? new THREE.MeshStandardMaterial({ roughness: 0.38 })
    : new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28 })
  const cloth = simple
    ? new THREE.MeshStandardMaterial({ roughness: 0.95 })
    : new THREE.MeshPhysicalMaterial({ roughness: 0.95, sheen: 0.6, sheenRoughness: 0.6, bumpMap: knit(), bumpScale: 1.2 })
  const metal = new THREE.MeshStandardMaterial({ color: '#d5d9e6', metalness: 1, roughness: 0.28 })
  const dark = new THREE.MeshStandardMaterial({ color: '#14172b', roughness: 0.6 })
  const inner = new THREE.MeshStandardMaterial({ color: '#2a2f4d', roughness: 0.7, side: THREE.DoubleSide })
  const paper = new THREE.MeshStandardMaterial({ color: '#9aa1c0', roughness: 0.55, side: THREE.DoubleSide })

  const root = new THREE.Group()
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }

  add(root, strap(0, 1, 0, (s) => 0.13 + 0.12 * s, 0.055, 0.6), shell)
  add(root, strap(0.17, 0.83, -0.1, (s) => 0.12 + 0.12 * s, 0.075, 0.75), cloth)

  const geo = {
    shell: oval(shellProfile()),
    cushion: oval(loop(-0.2, 0.15, 0.185, 0.17, 0.75), true),
    lining: oval([[-0.02, 0.12, 0], [-0.02, 0.12, 0.5], [-0.02, 0.12], [-0.06, 0.13], [-0.075, 0.16], [-0.085, 0.16, 0.5], [-0.085, 0.16, 0]]),
    ring: oval(loop(-0.005, 0.0625, 0.022, 0.0475, 1, 12), true), // reaches into the cushion so no gap shows the dark inside
    plate: oval([[0.02, 0.12, 0], [0.02, 0.12, 0.6], [0.02, 0.12], [0.03, 0.1], [0.07, 0.1], [0.08, 0.12], [0.08, 0.12, 0.6], [0.08, 0.12, 0]]),
    well: oval([[0.3, 0.08, 0], [0.3, 0.08, 0.6], [0.3, 0.08], [0.28, 0.07], [0.03, 0.065]]),
    basket: new THREE.CylinderGeometry(0.24, 0.4, 0.16, 64, 1, true).rotateZ(-Math.PI / 2),
    dome: new THREE.SphereGeometry(0.13, 32, 16).scale(0.5, 1, 1),
    rim: new THREE.TorusGeometry(0.36, 0.035, 16, 72).rotateY(Math.PI / 2),
    cone: new THREE.LatheGeometry([[0.02, 0], [0.12, 0], [0.18, 0.02], [0.27, 0.06], [0.31, 0.09], [0.34, 0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 64).rotateZ(Math.PI / 2),
    magnet: new THREE.CylinderGeometry(0.19, 0.19, 0.12, 48).rotateZ(Math.PI / 2),
    stem: new THREE.CylinderGeometry(0.042, 0.042, 0.34, 24),
    socket: new THREE.CapsuleGeometry(0.072, 0.1, 8, 28),
    collar: new THREE.CylinderGeometry(0.075, 0.085, 0.06, 32),
    dial: new THREE.CylinderGeometry(0.075, 0.075, 0.07, 40),
    slot: new THREE.CapsuleGeometry(0.014, 0.09, 6, 12),
  }

  const parts = {}
  for (const side of [1, -1]) {
    add(root, geo.stem, metal, side * 1.16, 0.02, 0)
    add(root, geo.socket, metal, side * 1.155, 0.17, 0)
    const cup = new THREE.Group()
    cup.position.set(side * 0.96, -0.86, 0)
    cup.scale.x = side
    cup.rotation.z = side * -0.05
    root.add(cup)

    const cushion = new THREE.Group(), driver = new THREE.Group(), body = new THREE.Group()
    cup.add(cushion, driver, body)
    add(cushion, geo.cushion, cloth)
    add(cushion, geo.lining, dark)
    add(cushion, geo.ring, metal)
    add(body, geo.shell, shell)
    add(body, geo.well, inner)
    add(body, geo.collar, metal, 0.16, H + 0.01, 0)
    add(body, geo.dial, metal, 0.17, H - 0.07, -0.33).rotation.x = -0.42
    for (const y of [0.18, -0.42]) add(body, geo.slot, dark, 0.15, y, W - (y > 0 ? 0.004 : 0.055))

    // Only one cup comes apart, so only one needs insides.
    if (side === 1) {
      const plate = add(driver, geo.plate, dark)
      add(driver, geo.basket, metal, 0.16)
      add(driver, geo.rim, dark, 0.1)
      add(driver, geo.cone, paper, 0.17)
      add(driver, geo.dome, shell, 0.17)
      add(driver, geo.magnet, dark, 0.26)
      Object.assign(parts, { cushion, driver, shell: body, plate })
      driver.visible = false
    }
  }

  // Where each callout line touches its part.
  const anchors = {}
  for (const [name, x] of [['cushion', -0.2], ['driver', 0.12], ['shell', 0.2]]) {
    anchors[name] = new THREE.Object3D()
    anchors[name].position.set(x, name === 'driver' ? -0.42 : -H, 0)
    parts[name].add(anchors[name])
  }

  return {
    root, shell, cloth, anchors,
    explode(e) {
      parts.cushion.position.x = -0.15 * e
      parts.driver.position.x = 0.76 * e
      parts.plate.position.x = -0.6 * e
      parts.shell.position.x = 1.35 * e
      parts.driver.visible = e > 0.01
    },
  }
}
