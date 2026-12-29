import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createHeadphones } from './headphones.js'
import { plaster } from './plaster.js'

const COLOURS = [
  { name: 'Cobalt', shell: '#3049d8', cloth: '#1d2660', wall: '#a9b8e8' },
  { name: 'Tomato', shell: '#d93a22', cloth: '#6b1a1c', wall: '#f0b4c3' },
  { name: 'Chalk', shell: '#d2d9ec', cloth: '#8a93b2', wall: '#8fc2a6' },
  { name: 'Fern', shell: '#1c6b4c', cloth: '#123b2f', wall: '#cdb8ea' },
]
const NIGHT = { wall: '#1b2145', lit: '#3c4c9c' }
const SUNLIT = '#fff0b8'
const BATTERY = 3 // index of the section that happens at night

// One pose per section. x, y and px, py are fractions of half the visible area,
// so the layout holds at any window size. p* place the patch of window light.
const WIDE = [
  { x: 0.07, y: 0.2, s: 1.12, ry: -0.45, rx: 0.06, rz: 0, e: 0, px: 0.2, py: 0.06, pk: 0.27, pw: 0.95, ph: 1.06 },
  { x: -0.5, y: 0.1, s: 1.04, ry: 0.5, rx: 0.12, rz: 0, e: 1, px: -0.3, py: 0.03, pk: 0.12, pw: 1.33, ph: 0.96 },
  { x: 0.34, y: 0.08, s: 1.45, ry: -0.72, rx: 0.3, rz: 0.12, e: 0, px: 0.5, py: -0.08, pk: -0.1, pw: 1.15, ph: 1.08 },
  { x: -0.02, y: 0.3, s: 1.1, ry: 0.5, rx: -0.05, rz: 0, e: 0, px: 0.14, py: 0.3, pk: -0.3, pw: 0.9, ph: 0.68 },
  { x: 0.32, y: 0.14, s: 1.3, ry: -0.45, rx: 0.08, rz: 0, e: 0, px: 0.46, py: 0, pk: 0.27, pw: 1.1, ph: 1.08 },
]
const TALL = [
  { x: -0.18, y: 0.45, s: 0.68, ry: -0.45, rx: 0.06, rz: 0, e: 0, px: 0.22, py: 0.34, pk: 0.27, pw: 0.5, ph: 0.52 },
  { x: -0.3, y: 0.4, s: 0.6, ry: 0.78, rx: 0.12, rz: 0, e: 1, px: 0.06, py: 0.3, pk: 0.12, pw: 0.58, ph: 0.54 },
  { x: -0.12, y: 0.36, s: 0.86, ry: -0.72, rx: 0.3, rz: 0.12, e: 0, px: 0.28, py: 0.24, pk: -0.1, pw: 0.5, ph: 0.66 },
  { x: -0.14, y: 0.36, s: 0.74, ry: 0.5, rx: -0.05, rz: 0, e: 0, px: 0.26, py: 0.28, pk: -0.3, pw: 0.48, ph: 0.6 },
  { x: -0.16, y: 0.36, s: 0.78, ry: -0.45, rx: 0.08, rz: 0, e: 0, px: 0.24, py: 0.24, pk: 0.27, pw: 0.5, ph: 0.68 },
]

const root = document.documentElement
const canvas = document.querySelector('#room')
const sections = [...document.querySelectorAll('main section')]
const stages = sections.map((s) => s.firstElementChild)
const still = matchMedia('(prefers-reduced-motion: reduce)')
const motionButton = document.querySelector('.motion')
let calm = false // true holds everything still
let picked = 0
let room = null

/* Motion follows the system setting until the visitor chooses for this page. */
let chosen = null
try { chosen = localStorage.getItem('aura-motion') } catch { /* storage is blocked, so the choice lasts for this visit only */ }
function setMotion() {
  calm = chosen ? chosen === 'off' : still.matches
  root.classList.toggle('calm', calm)
  motionButton.textContent = calm ? 'Turn motion on' : 'Turn motion off'
  room?.settle()
}
motionButton.addEventListener('click', () => {
  chosen = calm ? 'on' : 'off'
  try { localStorage.setItem('aura-motion', chosen) } catch { /* as above */ }
  setMotion()
})
still.addEventListener('change', setMotion)
setMotion()

/* Colour pickers */
for (const set of document.querySelectorAll('[data-picker]')) {
  COLOURS.forEach((c, i) => {
    const label = document.createElement('label')
    label.style.setProperty('--dot', c.shell)
    const named = set.dataset.picker === 'main'
    label.innerHTML = `<input type="radio" name="${set.dataset.picker}" value="${i}" ${named ? '' : `aria-label="${c.name}"`}><i></i>${named ? `<b>${c.name}</b>` : ''}`
    set.append(label)
  })
  set.addEventListener('change', (e) => pick(+e.target.value))
}
function pick(i) {
  picked = i
  const c = COLOURS[i]
  for (const input of document.querySelectorAll('[data-picker] input')) input.checked = +input.value === i
  root.style.setProperty('--wall', c.wall)
  document.querySelector('[name=theme-color]').content = c.wall
  canvas.setAttribute('aria-label', `Aura headphones in ${c.name}, hanging in window light`)
  room?.repaint()
}
pick(0)

try {
  room = createRoom()
} catch (err) {
  console.error('3D scene could not start:', err)
  canvas.hidden = true
  document.querySelector('.labels').hidden = true
  document.querySelector('.no3d').hidden = false
  motionButton.hidden = true
}

function createRoom() {
  const coarse = matchMedia('(pointer: coarse)').matches
  // Without a graphics card the processor draws every pixel, so give it far less to do.
  const probe = document.createElement('canvas').getContext('webgl2')
  const info = probe?.getExtension('WEBGL_debug_renderer_info')
  const software = /basic render|swiftshader|llvmpipe/i.test(info ? probe.getParameter(info.UNMASKED_RENDERER_WEBGL) : '')
  probe?.getExtension('WEBGL_lose_context')?.loseContext()

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  if (software) renderer.shadowMap.type = THREE.BasicShadowMap
  let ratio = Math.min(devicePixelRatio, coarse ? 1.75 : 2)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 60)
  camera.position.z = 14
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()

  const WALL_Z = -2.2
  const wallScale = (14 - WALL_Z) / 14 // how much more the camera sees at the wall than at the model
  const FRAME = 7 // distance from the wall to the window frame
  const RAY = new THREE.Vector2() // sideways and upward travel per unit towards the sun

  const sun = new THREE.DirectionalLight('#ffe6b0', 3)
  sun.target.position.z = WALL_Z
  sun.castShadow = true
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 1.5
  sun.shadow.camera.far = 40
  const bounce = new THREE.HemisphereLight('#ffffff', '#ffffff', 0.9)
  scene.add(sun, sun.target, bounce)

  /* The wall: sunlit paint, or the shaded coat wherever the sun is blocked. Light from the
     window patch spreads over the plaster, and the model darkens the wall close behind it. */
  const shade = new THREE.ShadowMaterial({ color: COLOURS[0].wall, transparent: false, toneMapped: false })
  const coat = {
    uLit: { value: new THREE.Color(SUNLIT) }, uNext: { value: new THREE.Color(COLOURS[0].wall) }, uRoll: { value: 0 },
    uSize: { value: new THREE.Vector2(1, 1) }, uHalf: { value: new THREE.Vector2(1, 1) }, // the wall in pixels and in scene units
    uPlaster: { value: plaster() }, uPatch: { value: new THREE.Vector2() }, uPhones: { value: new THREE.Vector3(0, 0, 1) },
  }
  shade.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, coat)
    // The new coat goes on in five roller strokes, top to bottom, alternating direction.
    s.fragmentShader = 'uniform vec3 uLit, uNext, uPhones; uniform float uRoll; uniform vec2 uSize, uHalf, uPatch; uniform sampler2D uPlaster;\n' + s.fragmentShader.replace(
      'gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',
      `vec2 st = gl_FragCoord.xy / uSize;
      float lane = floor( ( 1.0 - st.y ) * 5.0 );
      float along = mod( lane, 2.0 ) < 0.5 ? st.x : 1.0 - st.x;
      float reach = clamp( uRoll * 1.8 - lane * 0.2, 0.0, 1.0 ) * 1.02;
      vec3 paint = mix( color, uNext, step( along + 0.0001, reach ) );
      vec2 at = ( st * 2.0 - 1.0 ) * uHalf;
      float relief = texture2D( uPlaster, at * 0.22 ).r * 2.0 - 1.0;
      vec2 fromPatch = at - uPatch;
      float spill = 1.0 / ( 1.0 + dot( fromPatch, fromPatch ) * 0.045 );
      spill *= spill;
      vec2 fromPhones = ( at - uPhones.xy ) / uPhones.z;
      float behind = 1.0 / ( 1.0 + dot( fromPhones, fromPhones ) * 0.35 );
      behind *= behind;
      // Far from the window the paint gets deeper in colour, not greyer.
      vec3 hue = paint / max( paint.r, max( paint.g, paint.b ) );
      paint *= mix( vec3( 1.0 ), hue, 0.75 * ( 1.0 - spill ) + 0.25 * behind ) * mix( 0.8, 1.1, spill ) * ( 1.0 - 0.26 * behind );
      paint = ( paint + uLit * 0.09 * spill ) * ( 1.0 + relief * 0.09 );
      vec3 sunlit = uLit * mix( 0.88, 1.03, spill ) * ( 1.0 + relief * 0.11 );
      gl_FragColor = vec4( mix( paint, sunlit, getShadowMask() ), 1.0 );`,
    )
  }
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), shade)
  wall.position.z = WALL_Z
  wall.receiveShadow = true
  scene.add(wall)

  /* The window frame is never drawn. It only blocks the sun. */
  const frameShape = new THREE.Shape([[-60, -60], [60, -60], [60, 60], [-60, 60]].map((p) => new THREE.Vector2(...p)))
  for (const [cx, cy] of [[-1.24, 1.55], [1.24, 1.55], [-1.24, -1.55], [1.24, -1.55]]) {
    const w = 1.12, h = 1.42
    frameShape.holes.push(new THREE.Path([[cx - w, cy - h], [cx - w, cy + h], [cx + w, cy + h], [cx + w, cy - h]].map((p) => new THREE.Vector2(...p))))
  }
  const frame = new THREE.Mesh(
    new THREE.ShapeGeometry(frameShape),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }),
  )
  frame.castShadow = true
  frame.frustumCulled = false
  frame.matrixAutoUpdate = false
  scene.add(frame)

  const phones = createHeadphones(software)
  phones.root.rotation.order = 'XYZ'
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 12, 8).translate(0, 6, 0), new THREE.MeshStandardMaterial({ color: NIGHT.wall, roughness: 0.8 }))
  cord.castShadow = true
  scene.add(phones.root, cord)

  const labels = [...document.querySelectorAll('.labels span')].map((el, i) => ({ el, i, anchor: phones.anchors[el.dataset.part] }))

  /* State */
  const target = { shell: new THREE.Color(), cloth: new THREE.Color() }
  const dayWall = new THREE.Color(COLOURS[0].wall)
  const nightWall = new THREE.Color(NIGHT.wall), dayLit = new THREE.Color(SUNLIT), nightLit = new THREE.Color(NIGHT.lit)
  const mouse = new THREE.Vector2(), look = new THREE.Vector2()
  const v = new THREE.Vector3()
  const pose = {}
  let width = 0, height = 0, halfW = 1, halfH = 1, poses = WIDE, fit = 1
  let goal = 0, at = 0, spin = 0, dark = 0, roll = 1, clock = 0, last = 0, dirty = true, ready = false
  let slow = 0, scrolling = false, scrolledAt = -Infinity

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    // On the processor a full-size frame is slow, so the picture is smaller only while the page scrolls.
    renderer.setPixelRatio(software ? (calm ? 1.5 : scrolling ? 0.6 : 1) : ratio)
    const detail = coarse || (software && !calm) ? 2048 : 4096 // a still picture can afford clean edges
    if (sun.shadow.mapSize.x !== detail) {
      sun.shadow.mapSize.setScalar(detail)
      sun.shadow.map?.dispose()
      sun.shadow.map = null
    }
    renderer.setSize(width, height, false)
    renderer.getDrawingBufferSize(coat.uSize.value)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    halfH = Math.tan(THREE.MathUtils.degToRad(13)) * 14
    halfW = halfH * camera.aspect
    coat.uHalf.value.set(halfW, halfH).multiplyScalar(wallScale)
    poses = camera.aspect < 0.85 ? TALL : WIDE
    // Short phones give more of the screen to text, so the model shrinks and moves up.
    fit = poses === TALL ? THREE.MathUtils.clamp((height - 200) / 640, 0.55, 1) : 1
    // The sun sits lower to the side on wide screens and higher up on phones,
    // so the shadow lands beside the model where there is room for it.
    if (poses === TALL) RAY.set(-0.32, 0.44)
    else RAY.set(-0.85, 0.42)
    sun.position.set(RAY.x, RAY.y, 1).multiplyScalar(16).add(sun.target.position)
    const w = halfW * 1.16, h = halfH * 1.16
    const across = w + h * 0.4 + 0.5, up = h + w * 0.4 + 0.5
    Object.assign(sun.shadow.camera, { left: -across, right: across, top: up, bottom: -up })
    sun.shadow.camera.updateProjectionMatrix()
    scroll()
  }

  // Section i holds while its stage is pinned, then blends into i + 1.
  function scroll() {
    const y = scrollY
    goal = sections.length - 1
    for (let i = 0; i < sections.length - 1; i++) {
      const leave = sections[i].offsetTop + sections[i].offsetHeight - stages[i].offsetHeight
      const arrive = sections[i + 1].offsetTop
      if (y < arrive) {
        goal = i + THREE.MathUtils.clamp((y - leave) / (arrive - leave), 0, 1)
        break
      }
    }
    const base = Math.floor(goal), f = goal - base
    stages.forEach((el, i) => {
      const o = i === base ? 1 - f * 2.4 : i === base + 1 ? f * 2.4 - 1.4 : 0
      el.style.opacity = calm ? '' : THREE.MathUtils.clamp(o, 0, 1)
    })
    root.classList.toggle('night', Math.round(goal) === BATTERY)
    if (root.classList.contains('night')) root.style.removeProperty('--wall')
    else root.style.setProperty('--wall', COLOURS[picked].wall)
    dirty = true
  }

  function draw(now) {
    requestAnimationFrame(draw)
    if (software && !calm && now - last < 48) return // at most 20 frames a second, so the computer stays usable
    if (software && !calm && scrolling !== now - scrolledAt < 600) {
      scrolling = !scrolling
      resize()
    }
    const raw = (now - last) / 1000
    last = now
    if (calm && !dirty) return
    dirty = false
    const dt = Math.min(raw, 0.1)
    // With reduced motion every value jumps straight to where it is going.
    const ease = (rate) => (calm || !ready ? 1 : 1 - Math.exp(-dt * rate))

    at += ((calm ? Math.round(goal) : goal) - at) * ease(7)
    const i = Math.min(Math.floor(at), poses.length - 2)
    const f = THREE.MathUtils.smootherstep(at - i, 0, 1)
    for (const k in poses[0]) pose[k] = THREE.MathUtils.lerp(poses[i][k], poses[i + 1][k], f)
    for (const k of ['s', 'pw', 'ph']) pose[k] *= fit
    if (poses === WIDE) pose.pw *= Math.min(1, camera.aspect / 1.55)
    for (const k of ['y', 'py']) pose[k] += (1 - fit) * 0.35

    // Full slow turns at the start and end. A gentle sway in between, so each feature stays in view.
    if (calm) spin = 0
    else {
      clock += dt
      const turning = at < 0.3 || at > poses.length - 1.3
      if (turning) spin += dt * 0.24
      else spin += (Math.round(spin / (Math.PI * 2)) * Math.PI * 2 + Math.sin(clock * 0.5) * 0.12 - spin) * ease(3)
      look.lerp(mouse, ease(4))
    }

    const { root: body } = phones
    body.position.set(pose.x * halfW, pose.y * halfH + (calm ? 0 : Math.sin(clock * 0.8) * 0.03), pose.e * 0.6)
    body.scale.setScalar(pose.s)
    // Opened up, the cup reaches almost to the wall, so it turns less.
    const free = 1 - pose.e * 0.6
    body.rotation.set(pose.rx + look.y * 0.22, pose.ry + spin + look.x * 0.4 * free, pose.rz)
    phones.explode(pose.e)
    body.updateMatrixWorld()
    cord.position.copy(body.localToWorld(v.set(0, 1.46, 0)))

    // Skew the frame like light through a side window, then slide it up the sun's rays.
    coat.uPatch.value.set(pose.px * halfW, pose.py * halfH).multiplyScalar(wallScale)
    // Its soft shade falls away from the sun, a little below and beside the model.
    coat.uPhones.value.set(body.position.x * wallScale + 0.45, body.position.y * wallScale - 0.5, pose.s * 1.5)
    frame.matrix.set(
      pose.pw, 0, 0, pose.px * halfW * wallScale + RAY.x * FRAME,
      pose.pk * pose.pw, pose.ph, 0, pose.py * halfH * wallScale + RAY.y * FRAME,
      0, 0, 1, WALL_Z + FRAME,
      0, 0, 0, 1,
    )
    frame.matrixWorldNeedsUpdate = true

    dark += ((Math.round(goal) === BATTERY ? 1 : 0) - dark) * ease(5)
    phones.shell.color.lerp(target.shell, ease(6))
    phones.cloth.color.lerp(target.cloth, ease(6))
    if (roll < 1) roll = calm ? 1 : Math.min(1, roll + dt / 1.1)
    if (roll === 1) dayWall.set(COLOURS[picked].wall)
    coat.uRoll.value = roll === 1 ? 0 : 1 - (1 - roll) ** 2
    shade.color.copy(dayWall).lerp(nightWall, dark)
    coat.uNext.value.set(COLOURS[picked].wall).lerp(nightWall, dark)
    coat.uLit.value.copy(dayLit).lerp(nightLit, dark)
    sun.color.set('#ffe6b0').lerp(v2.set('#9db4ff'), dark)
    sun.intensity = 3 - dark * 1.4
    bounce.color.copy(shade.color)
    bounce.intensity = 0.9 - dark * 0.2
    scene.environmentIntensity = 0.5 - dark * 0.22

    renderer.render(scene, camera)

    for (const { el, i: n, anchor } of labels) {
      anchor.getWorldPosition(v).project(camera)
      el.style.setProperty('--lead', `${n === 1 ? (poses === TALL ? 104 : 62) : 28}px`)
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * width}px, ${(-v.y * 0.5 + 0.5) * height + 8}px)${n ? '' : ' translateX(-100%)'}`
      el.style.opacity = THREE.MathUtils.clamp((pose.e - 0.85) * 7, 0, 1)
    }

    // Reduced motion draws once per change, so frame gaps mean nothing there.
    if (ready && !calm && !software && raw < 1) {
      slow = raw > 0.024 ? slow + raw : Math.max(0, slow - raw)
      if (slow > 1 && ratio > 0.75) {
        ratio = Math.max(0.75, ratio * 0.8)
        slow = 0
        resize()
      }
    }
    ready = true
  }
  const v2 = new THREE.Color()

  function repaint() {
    const c = COLOURS[picked]
    target.shell.set(c.shell)
    target.cloth.set(c.cloth)
    roll = ready ? 0 : 1
    dirty = true
    scroll()
  }

  addEventListener('resize', resize)
  addEventListener('scroll', () => { scrolledAt = performance.now(); scroll() }, { passive: true })
  addEventListener('pointermove', (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true })
  root.addEventListener('pointerleave', () => mouse.set(0, 0))
  const settle = () => { mouse.set(0, 0); look.set(0, 0); resize() }
  resize()
  repaint()
  at = goal
  requestAnimationFrame(draw)
  return { repaint, settle }
}
