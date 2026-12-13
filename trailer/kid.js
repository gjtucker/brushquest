// A stylised 3D child who stands in for a real person in front of the camera.
// The trailer feeds this render to the game as its webcam, so the real face
// detector, cap tracker and AR overlays all run against it.
import * as T from 'three'
import { toothbrush, bottomX } from '../brush.js'

const v = (...a) => new T.Vector3(...a)
const ease = (x) => x * x * (3 - 2 * x)
const lerp = (a, b, k) => a + (b - a) * k

// Where the brush head rests for each of the six zones, in head units, and
// the direction of the handle. Order matches family.js: top left, top front,
// top right, bottom right, bottom front, bottom left. The child's left is +x.
const zones = [
  { at: [0.12, 0.07, 0.86], tilt: 0.3, depth: 0.95 },
  { at: [0.0, 0.07, 0.9], tilt: 0.42, depth: 0.9 },
  { at: [-0.2, 0.07, 0.83], tilt: 0.56, depth: 0.82 },
  { at: [-0.2, -0.07, 0.83], tilt: 0.66, depth: 0.8 },
  { at: [0.0, -0.07, 0.9], tilt: 0.52, depth: 0.88 },
  { at: [0.12, -0.07, 0.86], tilt: 0.4, depth: 0.93 },
]

function wall() {
  // Soft, low-saturation bathroom so nothing competes with the brush dots.
  const c = document.createElement('canvas')
  c.width = 1600
  c.height = 900
  const g = c.getContext('2d')
  const paint = g.createLinearGradient(0, 0, 0, 900)
  paint.addColorStop(0, '#dfe9ee')
  paint.addColorStop(1, '#cbd9e1')
  g.fillStyle = paint
  g.fillRect(0, 0, 1600, 900)
  // Window with morning light.
  g.fillStyle = '#f7fbfc'
  g.beginPath()
  g.roundRect(1040, 70, 400, 430, 26)
  g.fill()
  const sky = g.createLinearGradient(0, 90, 0, 480)
  sky.addColorStop(0, '#cfe6f3')
  sky.addColorStop(1, '#eef4ee')
  g.fillStyle = sky
  g.beginPath()
  g.roundRect(1062, 92, 356, 386, 14)
  g.fill()
  g.fillStyle = '#f7fbfc'
  g.fillRect(1232, 92, 16, 386)
  g.fillRect(1062, 276, 356, 16)
  // Tiles on the lower wall.
  g.fillStyle = '#eef3f4'
  g.fillRect(0, 560, 1600, 340)
  g.strokeStyle = '#d3dee2'
  g.lineWidth = 5
  for (let x = 0; x <= 1600; x += 114) {
    g.beginPath()
    g.moveTo(x, 560)
    g.lineTo(x, 900)
    g.stroke()
  }
  for (let y = 560; y <= 900; y += 114) {
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(1600, y)
    g.stroke()
  }
  g.fillStyle = '#b9cbd3'
  g.fillRect(0, 548, 1600, 14)
  // Shelf with a cup, a bottle and a plant.
  g.fillStyle = '#c9b49c'
  g.beginPath()
  g.roundRect(120, 372, 420, 20, 8)
  g.fill()
  g.fillStyle = '#f4f1ea'
  g.beginPath()
  g.roundRect(170, 286, 70, 88, 10)
  g.fill()
  g.fillStyle = '#b8c7d6'
  g.beginPath()
  g.roundRect(280, 250, 46, 124, 12)
  g.fill()
  g.fillStyle = '#e9e2d6'
  g.beginPath()
  g.roundRect(400, 318, 84, 56, 10)
  g.fill()
  g.fillStyle = '#a9bfae'
  for (const [x, y, r] of [
    [442, 290, 34],
    [410, 302, 24],
    [474, 300, 26],
    [444, 258, 22],
  ]) {
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
  }
  // Towel on a rail.
  g.fillStyle = '#b9cbd3'
  g.fillRect(90, 610, 330, 10)
  g.fillStyle = '#e7dccf'
  g.beginPath()
  g.roundRect(150, 612, 200, 250, 12)
  g.fill()
  g.fillStyle = '#d8cbbb'
  g.fillRect(150, 790, 200, 16)
  const blurred = document.createElement('canvas')
  blurred.width = 1600
  blurred.height = 900
  const b = blurred.getContext('2d')
  b.filter = 'blur(7px)'
  b.drawImage(c, 0, 0)
  const texture = new T.CanvasTexture(blurred)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function createKid(canvas, look = {}) {
  const W = canvas.width,
    H = canvas.height
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  renderer.setSize(W, H, false)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(30, W / H, 0.1, 60)
  camera.position.set(0, 0.3, 8.1)
  camera.lookAt(0, -0.2, 0)
  const back = new T.Mesh(
    new T.PlaneGeometry(19.2, 10.8),
    new T.MeshBasicMaterial({ map: wall() }),
  )
  back.position.set(0, 0.4, -7)
  scene.add(back)
  const key = new T.DirectionalLight(0xfff3e6, 2.0)
  key.position.set(3.5, 5, 6)
  const fill = new T.DirectionalLight(0xdfeaff, 0.55)
  fill.position.set(-5, 1, 4)
  scene.add(key, fill, new T.HemisphereLight(0xffffff, 0xc9d3e4, 1.5))

  const skin = look.skin ?? 0xf0b48c,
    hair = look.hair ?? 0x4a2c1c,
    shirt = look.shirt ?? 0x6f8fd8,
    ink = 0x2b1823
  const sphere = new T.SphereGeometry(1, 40, 28)
  const mats = new Map()
  const mat = (color, roughness = 0.62) => {
    const id = color + ':' + roughness
    if (!mats.has(id))
      mats.set(id, new T.MeshStandardMaterial({ color, roughness }))
    return mats.get(id)
  }
  function oval(parent, color, x, y, z, w, h, d, rough) {
    const mesh = new T.Mesh(sphere, mat(color, rough))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    parent.add(mesh)
    return mesh
  }
  function limb(parent, color, radius) {
    const mesh = new T.Mesh(new T.CapsuleGeometry(radius, 1, 8, 20), mat(color))
    parent.add(mesh)
    return (a, b) => {
      mesh.position.copy(a).add(b).multiplyScalar(0.5)
      mesh.scale.set(1, a.distanceTo(b), 1)
      mesh.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize())
    }
  }

  const body = new T.Group()
  scene.add(body)
  // Pyjama top with a collar and soft stripes.
  oval(body, shirt, 0, -2.08, -0.16, 1.62, 1.22, 0.78)
  for (const s of [-1, 1]) {
    oval(body, shirt, s * 1.34, -1.72, -0.16, 0.56, 0.6, 0.56)
    oval(body, 0xf4f6fb, s * 0.3, -0.99, 0.2, 0.3, 0.1, 0.24).rotation.z =
      -s * 0.5
  }
  oval(body, skin, 0, -0.72, 0, 0.36, 0.5, 0.34)

  const head = new T.Group()
  body.add(head)
  oval(head, skin, 0, 0.41, 0, 0.9, 1.05, 0.87)
  // Hair: a cap, a swept fringe and tufts.
  oval(head, hair, 0, 0.98, -0.14, 0.97, 0.7, 0.93, 0.85)
  for (let i = -3; i <= 3; i++)
    oval(
      head,
      hair,
      i * 0.24 + 0.06,
      1.24 - 0.034 * i * i,
      0.5 - 0.04 * i * i,
      0.3,
      0.27 + 0.03 * i,
      0.3,
      0.85,
    ).rotation.z = 0.5
  oval(head, hair, 0.16, 1.62, -0.05, 0.2, 0.2, 0.18, 0.85).rotation.z = -0.5
  oval(head, hair, -0.1, 1.6, -0.12, 0.17, 0.2, 0.16, 0.85).rotation.z = 0.4
  const lids = []
  for (const s of [-1, 1]) {
    oval(head, skin, s * 0.88, 0.33, -0.02, 0.17, 0.25, 0.13)
    oval(head, hair, s * 0.84, 0.82, -0.12, 0.2, 0.42, 0.56, 0.85)
    oval(head, 0xffffff, s * 0.31, 0.53, 0.775, 0.17, 0.176, 0.09, 0.3)
    oval(head, 0x5b3a25, s * 0.305, 0.525, 0.84, 0.112, 0.124, 0.05, 0.3)
    oval(head, ink, s * 0.303, 0.525, 0.872, 0.066, 0.076, 0.03, 0.3)
    oval(head, 0xffffff, s * 0.303 - 0.035, 0.572, 0.895, 0.028, 0.028, 0.014)
    const lid = oval(head, skin, s * 0.31, 0.56, 0.79, 0.185, 0.19, 0.1)
    lid.visible = false
    lids.push(lid)
    oval(head, hair, s * 0.31, 0.83, 0.76, 0.17, 0.036, 0.034).rotation.z =
      s * 0.1
    oval(head, 0xee9c8c, s * 0.55, 0.16, 0.6, 0.17, 0.11, 0.1)
  }
  oval(head, skin, 0, 0.3, 0.87, 0.105, 0.085, 0.11)
  // The mouth opens for brushing and closes into a smile otherwise.
  // A skin-coloured lip covers the top of the oval to leave a grin.
  const mouth = oval(head, 0x6a2630, 0, 0.0, 0.8, 0.29, 0.17, 0.06)
  const lip = oval(head, skin, 0, 0.16, 0.8, 0.4, 0.16, 0.09)
  const teeth = oval(head, 0xfffaf2, 0, 0.05, 0.835, 0.21, 0.05, 0.03, 0.3)
  const lower = oval(head, 0xfffaf2, 0, -0.06, 0.83, 0.18, 0.03, 0.03, 0.3)

  const brush = new T.Group()
  const model = toothbrush({ base: look.brush ?? 0xe8312e }, 'dots')
  brush.add(model)
  scene.add(brush)
  const hand = new T.Group()
  scene.add(hand)
  oval(hand, skin, 0, 0, 0, 0.27, 0.25, 0.23)
  for (let i = -1.5; i <= 1.5; i++)
    oval(hand, skin, i * 0.105, 0.02, 0.15, 0.075, 0.2, 0.12)
  oval(hand, skin, 0.17, 0.15, 0.1, 0.17, 0.09, 0.12)
  const forearm = limb(scene, skin, 0.2)
  const sleeve = limb(scene, shirt, 0.31)

  const state = { pose: 'idle', zone: 1, wide: 0 }
  // Smoothed values, advanced once per rendered frame.
  const now = {
    raise: 0,
    brush: 0,
    cheer: 0,
    wide: 0,
    open: 0,
    at: v(...zones[1].at),
    tilt: zones[1].tilt,
    depth: zones[1].depth,
    last: null,
  }
  function render(t) {
    const dt = now.last == null ? 0 : Math.min(0.1, Math.max(0, t - now.last))
    now.last = t
    const toward = (key, target, rate) => {
      now[key] = lerp(now[key], target, 1 - Math.exp(-rate * dt))
    }
    const z = zones[state.zone]
    toward('raise', state.pose === 'idle' ? 0 : 1, 5)
    toward('brush', state.pose === 'brush' ? 1 : 0, 6)
    toward('cheer', state.pose === 'cheer' ? 1 : 0, 5)
    toward('open', state.pose === 'brush' ? 1 : 0, 7)
    toward('wide', state.wide, 3)
    // Pull back during the session so the HUD never covers the face.
    camera.position.set(0, lerp(0.3, 0.45, now.wide), lerp(8.1, 9.6, now.wide))
    camera.lookAt(0, lerp(-0.2, 0.0, now.wide), 0)
    toward('tilt', z.tilt, 5)
    toward('depth', z.depth, 5)
    now.at.lerp(v(...z.at), 1 - Math.exp(-5 * dt))

    // Head and body sway a little, more while brushing.
    const sway = 0.5 + 0.5 * now.brush
    body.position.set(
      0.05 * Math.sin(t * 0.7),
      0.025 * Math.sin(t * 1.3) + 0.02 * now.brush * Math.sin(t * 16.4),
      0,
    )
    head.rotation.set(
      0.03 * Math.sin(t * 0.9) * sway,
      0.07 * Math.sin(t * 0.55) * sway - 0.05 * now.brush * (z.at[0] / 0.2),
      0.045 * Math.sin(t * 0.8 + 1) * sway + 0.05 * now.cheer,
    )
    const blink = (t + 0.4) % 3.4 < 0.13 || (t + 1.9) % 5.3 < 0.12
    lids.forEach((lid) => (lid.visible = blink))
    const open = now.open
    mouth.scale.set(lerp(0.29, 0.25, open), lerp(0.17, 0.16, open), 0.06)
    mouth.position.y = lerp(0.03, -0.01, open)
    lip.scale.set(0.4 * (1 - open), 0.16 * (1 - open), 0.09 * (1 - open))
    teeth.position.y = lerp(0.0, 0.085, open)
    teeth.scale.set(lerp(0.2, 0.19, open), lerp(0.045, 0.04, open), 0.03)
    lower.visible = open > 0.4
    lower.position.y = lerp(-0.03, -0.1, open)

    const tilt = lerp(lerp(0.3, now.tilt, now.brush), 1.5, now.cheer),
      depth = lerp(lerp(1.1, now.depth, now.brush), 0.25, now.cheer)
    const wobble = 0.05 * now.brush * Math.sin(t * 16.4 + 0.6)
    const shaft = v(
      -Math.cos(tilt + wobble) * Math.cos(depth),
      -Math.sin(tilt + wobble) * Math.cos(depth),
      Math.sin(depth),
    )
    // While brushing, the bristles sit inside the mouth: the handle enters
    // at the lips and the head is hidden behind them. Scrub in and out
    // along the handle with a small circular wobble.
    const stroke = now.brush * Math.sin(t * 16.4)
    const target = head
      .localToWorld(
        now.at.clone().add(v(0, 0.03 * now.brush * Math.cos(t * 16.4), 0)),
      )
      .addScaledVector(shaft, -0.33 + 0.085 * stroke)
    // Blend from resting below the frame, to showing the cap, to brushing,
    // to holding the brush up beside a grin.
    const show = v(-0.12, -0.12, 1.0)
    const rest = v(-1.5, -3.9, 1.3)
    const up = v(-1.5, 1.0, 0.75)
    const tip = rest
      .clone()
      .lerp(head.localToWorld(show.clone()), ease(now.raise))
      .lerp(target, ease(now.brush))
      .lerp(up, ease(now.cheer))
    brush.position.copy(tip)
    brush.scale.setScalar(0.5)
    brush.quaternion.setFromUnitVectors(v(1, 0, 0), shaft)
    brush.rotateX(lerp(1.9, -1.3, now.cheer))
    const grip = brush.localToWorld(v(2.55, 0, 0))
    hand.position.copy(grip)
    hand.quaternion.copy(brush.quaternion)
    hand.rotateZ(Math.PI / 2)
    // Two-bone arm from the shoulder to the hand, elbow out and down.
    const shoulder = v(-1.42, -1.5, -0.05).add(body.position)
    const reach = grip.clone().sub(shoulder)
    const armA = 1.45,
      armB = 1.55
    const d = Math.min(reach.length(), armA + armB - 0.02)
    const dir = reach.clone().normalize()
    const a = (armA * armA - armB * armB + d * d) / (2 * d)
    const bend = v(-0.75, -0.6, 0.35)
    bend.addScaledVector(dir, -bend.dot(dir)).normalize()
    const elbow = shoulder
      .clone()
      .addScaledVector(dir, a)
      .addScaledVector(bend, Math.sqrt(Math.max(0, armA * armA - a * a)))
    forearm(grip.clone().lerp(elbow, 0.1), elbow)
    sleeve(shoulder, elbow.clone().lerp(shoulder, 0.12))
    renderer.render(scene, camera)
    // Ground truth in the unmirrored frame, for debugging the tracker.
    const project = (p) => {
      const q = p.clone().project(camera)
      return { x: (1 + q.x) / 2, y: (1 - q.y) / 2 }
    }
    return {
      mouth: project(head.localToWorld(v(0, 0, 0.86))),
      cap: project(brush.localToWorld(v(bottomX, 0, 0))),
    }
  }
  return { render, state }
}
