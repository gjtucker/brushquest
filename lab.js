import { fitBrush, sampleBrush, locateBrush } from './plain.js'
import * as T from 'three'
import { toothbrush, bottomX } from './brush.js'
import { markerDetector } from './tracker.js'
import { shaftDirection, angleError } from './axis.js'
import './lab.css'
const W = 320,
  H = 240
const v = (...args) => new T.Vector3(...args)
function generator(seed) {
  let s = seed >>> 0
  return (lo = 0, hi = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return lo + ((hi - lo) * s) / 4294967296
  }
}
const kinds = ['dots', 'manual', 'electric', 'empty']
export function scenario(seed, index, kind = kinds[index % 4], room = 'bright') {
  const r = generator(seed ^ Math.imul(index + 1, 2654435761))
  const pick = (arr) => arr[Math.floor(r(0, arr.length))]
  const scene = {
    seed,
    index,
    kind,
    skin: pick([0xffce9d, 0xd99d72, 0xa36449, 0x744233, 0x542c24, 0xf5ba96]),
    hair: pick([0x271f24, 0x41291c, 0x994422, 0x684430, 0xebba60]),
    shirt: pick([0x145bb8, 0xb92437, 0x168478, 0xe28d2b, 0x894abd]),
    shape: r(0.88, 1.1),
    style: Math.floor(r(0, 3)),
    headScale: r(0.85, 1.1),
    turn: r(-0.28, 0.28),
    distance: r(4.8, 7.4),
    offset: r(-0.54, 0.54),
    height: r(-0.2, 0.32),
    tilt: r(0.03, 1.12),
    depth: r(0.23, 1.39),
    roll: r(-Math.PI, Math.PI),
    side: r() < 0.5 ? -1 : 1,
    brushScale: r(0.36, 0.53),
    grip: r(1.88, 3.6),
    base:
      kind === 'dots'
        ? 0xe8312e
        : pick([0xecf1fa, 0x20bcbd, 0x324380, 0xe8312e, 0x322633, 0xf285bb]),
    light: r(0.38, 1.45),
    warmth: r(-0.15, 0.15),
    blur: r(0, 1.28),
    noise: r(0, 10),
    background: pick([0x7f938c, 0x254773, 0xa8c7d5, 0xb69689, 0x6f615b]),
  }
  if (room !== 'dim') return scene
  // An evening room: one warm lamp, a child standing back from the tablet
  // with both hands on a brush turned partly away, and sometimes a second
  // person in view. The camera raises its gain, which amplifies the noise.
  return {
    ...scene,
    room,
    light: r(0.14, 0.42),
    warmth: r(0.12, 0.38),
    noise: r(3, 9),
    blur: r(0.2, 1.5),
    distance: r(6.4, 10.2),
    depth: r(0.1, 1.25),
    background: pick([0xb8a58c, 0x8a7a66, 0x6f615b, 0xc9b79c, 0x9c8f86]),
    twoHands: r() < 0.5,
    bystander: r() < 0.5,
    bystanderX: (r() < 0.5 ? -1 : 1) * r(1.9, 3.1),
    bystanderY: r(0.2, 1.1),
    bystanderScale: r(0.75, 1.5),
    bystanderSkin: pick([0xffce9d, 0xd99d72, 0xa36449, 0x744233]),
    exposure: r(88, 128),
  }
}
function dispose(group) {
  const resources = new Set()
  group.traverse((object) => {
    if (object.isMesh) {
      resources.add(object.geometry)
      resources.add(object.material)
    }
  })
  resources.forEach((r) => r.dispose())
}
function build(p) {
  const scene = new T.Scene()
  scene.background = new T.Color(p.background)
  // In an evening room the wall is as dim as the person in front of it.
  if (p.exposure) scene.background.multiplyScalar(0.3 + 0.9 * p.light)
  const sphere = new T.SphereGeometry(1, 24, 16)
  const materials = new Map()
  function oval(parent, color, x, y, z, w, h, d) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({ color, roughness: 0.58 }),
      )
    const mesh = new T.Mesh(sphere, materials.get(color))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    parent.add(mesh)
    return mesh
  }
  const light = new T.DirectionalLight(0xfff1e5, p.light * 2.1)
  light.position.set(3 * p.side, 5, 5)
  scene.add(light, new T.HemisphereLight(0xfffffe, 0xbecfe2, p.light * 1.65))
  const camera = new T.PerspectiveCamera(38, W / H, 0.1, 25)
  camera.position.set(0, 0.14, p.distance)
  camera.updateMatrixWorld()
  const head = new T.Group()
  head.position.set(p.offset, p.height, 0)
  head.rotation.y = p.turn
  head.scale.set(p.headScale * p.shape, p.headScale, p.headScale)
  scene.add(head)
  const ink = 0x2b1823
  if (p.bystander) {
    const other = new T.Group()
    other.position.set(p.offset + p.bystanderX, p.height + p.bystanderY, -1.6)
    other.scale.setScalar(p.bystanderScale)
    scene.add(other)
    person(other, p.bystanderSkin, 0x2c2622, 0x4b5563, 0)
  }
  const skin = p.skin,
    hair = p.hair
  person(head, skin, hair, p.shirt, p.style)
  function person(head, skin, hair, shirt, style) {
  oval(head, shirt, 0, -1.58, -0.12, 1.36, 0.97, 0.66)
  oval(head, skin, 0, -0.64, 0, 0.35, 0.49, 0.34)
  oval(head, skin, 0, 0.41, 0, 0.86, 1.07, 0.85)
  oval(head, hair, 0, 1.02, -0.1, 0.94, 0.62, 0.9)
  for (const s of [-1, 1]) {
    oval(head, skin, s * 0.83, 0.31, 0, 0.17, 0.24, 0.13)
    oval(head, 0xffffff, s * 0.296, 0.53, 0.789, 0.153, 0.154, 0.078)
    oval(head, ink, s * 0.286, 0.53, 0.856, 0.088, 0.109, 0.038)
    oval(head, 0xffffff, s * 0.286 - 0.028, 0.57, 0.89, 0.026, 0.026, 0.014)
    oval(head, hair, s * 0.3, 0.79, 0.744, 0.155, 0.033, 0.032).rotation.z =
      -s * 0.13
    if (style === 1) oval(head, hair, s * 0.81, 0.81, -0.14, 0.25, 0.72, 0.6)
    if (style === 2) oval(head, hair, s * 0.85, 1.3, -0.2, 0.45, 0.47, 0.49)
  }
  for (let i = -2; i <= 2; i++) {
    oval(
      head,
      hair,
      i * 0.32,
      1.21 - 0.056 * i * i,
      0.49 - 0.058 * i * i,
      0.35,
      0.28 + 0.058 * i,
      0.32,
    ).rotation.z = 0.3
  }
  oval(head, skin, 0, 0.304, 0.853, 0.108, 0.089, 0.11)
  oval(head, 0x60252e, 0, 0.006, 0.8, 0.26, 0.117, 0.056)
  oval(head, 0xfffaf2, 0, 0.045, 0.848, 0.2, 0.043, 0.018)
  }
  const origin = head.localToWorld(v(0, 0, 0.86))
  const shaft = v(
    p.side * Math.cos(p.tilt) * Math.cos(p.depth),
    -Math.sin(p.tilt) * Math.cos(p.depth),
    Math.sin(p.depth),
  )
  const brush = new T.Group()
  brush.position.copy(origin)
  brush.scale.setScalar(p.brushScale)
  brush.quaternion.setFromUnitVectors(v(1, 0, 0), shaft)
  brush.rotateX(p.roll)
  if (p.kind !== 'empty') {
    scene.add(brush)
    brush.add(toothbrush({ base: p.base }, p.kind))
    // The hand is in world space so its wrist stays below the face.
    const grip = brush.localToWorld(v(p.grip, 0, 0))
    const hand = new T.Group()
    hand.position.copy(grip)
    hand.scale.setScalar(p.headScale)
    hand.rotation.z = p.side * 0.46
    scene.add(hand)
    oval(hand, skin, 0, 0, 0, 0.245, 0.24, 0.207)
    oval(hand, p.shirt, 0, -0.76, -0.13, 0.213, 0.78, 0.23)
    for (let i = -1; i <= 1; i++)
      oval(hand, skin, i * 0.12, 0.009, 0.132, 0.086, 0.194, 0.118)
    oval(hand, skin, -p.side * 0.144, 0.14, 0.12, 0.16, 0.09, 0.12)
    if (p.twoHands) {
      // The other fist wraps the handle nearer the cap.
      const second = new T.Group()
      second.position.copy(
        brush.localToWorld(v(Math.min(3.35, p.grip + 0.95), 0, 0)),
      )
      second.scale.setScalar(p.headScale)
      second.rotation.z = -p.side * 0.5
      scene.add(second)
      oval(second, skin, 0, 0, 0, 0.245, 0.24, 0.207)
      oval(second, p.shirt, p.side * 0.5, -0.66, -0.13, 0.213, 0.78, 0.23)
      for (let i = -1; i <= 1; i++)
        oval(second, skin, i * 0.12, 0.009, 0.132, 0.086, 0.194, 0.118)
    }
  }
  function project(point) {
    const { x, y } = point.clone().project(camera)
    return { x: ((1 + x) * W) / 2, y: ((1 - y) * H) / 2 }
  }
  const mouth = project(origin)
  const cap = project(brush.localToWorld(v(bottomX, 0, 0)))
  const radius =
    cap.x -
    project(
      brush.localToWorld(v(bottomX, 0, 0)).add(v(-0.451 * p.brushScale, 0, 0)),
    ).x
  const faceWidth =
    project(head.localToWorld(v(0.86, 0.41, 0))).x -
    project(head.localToWorld(v(-0.86, 0.41, 0))).x
  return { scene, camera, mouth, cap, radius, faceWidth }
}
export function simulator(canvas) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setSize(2 * W, 2 * H, false)
  const detect = markerDetector(W, H)
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  // Learn from separate upright renders. Test poses, skin, lighting, hand,
  // noise and mouth landmarks are never provided to the calibration fit.
  const models = new Map()
  function reference(kind, base) {
    const key = kind + base
    if (models.has(key)) return models.get(key)
    const scene = new T.Scene()
    scene.background = new T.Color(0x809269)
    const half = 2.34 / 0.76
    const camera = new T.OrthographicCamera(
      (-half * W) / H,
      (half * W) / H,
      half,
      -half,
      0.1,
      22,
    )
    camera.position.z = 8
    const light = new T.DirectionalLight(0xfff8e7, 1.8)
    light.position.set(3, 5, 5)
    const brush = toothbrush({ base }, kind)
    brush.position.y = 1.83
    scene.add(brush, light, new T.HemisphereLight(0xffffff, 0xbecfe2, 1.5))
    const frames = []
    for (let i = 0; i < 16; i++) {
      brush.rotation.set(0, (i * Math.PI) / 8, -Math.PI / 2, 'YZX')
      renderer.render(scene, camera)
      ctx.drawImage(renderer.domElement, 0, 0, W, H)
      frames.push(sampleBrush(ctx.getImageData(0, 0, W, H).data, W, H))
    }
    dispose(scene)
    models.set(key, fitBrush(frames))
    return models.get(key)
  }

  function render(p, detector) {
    const profile =
      p.kind === 'dots'
        ? null
        : reference(p.kind === 'empty' ? 'manual' : p.kind, p.base)
    const { scene, camera, mouth, cap, radius, faceWidth } = build(p)
    renderer.render(scene, camera)
    ctx.filter = 'blur(' + p.blur + 'px)'
    ctx.drawImage(renderer.domElement, 0, 0, W, H)
    ctx.filter = 'none'
    dispose(scene)
    const image = ctx.getImageData(0, 0, W, H)
    const r = generator(p.index + p.seed)
    const pixels = image.data
    let gain = 1
    if (p.exposure) {
      let sum = 0
      for (let i = 0; i < pixels.length; i += 4)
        sum += 0.3 * pixels[i] + 0.59 * pixels[i + 1] + 0.11 * pixels[i + 2]
      gain = Math.min(6, (p.exposure * pixels.length) / 4 / sum)
    }
    for (let i = 0; i < pixels.length; i += 4) {
      // Each channel has its own sensor noise once the gain is raised.
      const n = r(-p.noise, p.noise)
      const m = p.exposure ? r(-p.noise, p.noise) : n
      const o = p.exposure ? r(-p.noise, p.noise) : n
      pixels[i] = (pixels[i] * (1 + p.warmth) + n) * gain
      pixels[i + 1] = (pixels[i + 1] + m) * gain
      pixels[i + 2] = (pixels[i + 2] * (1 - p.warmth) + o) * gain
    }
    ctx.putImageData(image, 0, 0)
    // Both estimators see the same raw image. Draw annotations only afterwards.
    const found = detect(pixels)
    const face = detector?.read(
      canvas,
      performance.now(),
      found && { x: found.x / W, y: found.y / H },
    )
    const measured = face ? { x: (1 - face.x) * W, y: face.y * H } : null
    const start = measured ?? mouth
    const axis =
      detector && !face
        ? null
        : shaftDirection(pixels, W, H, start, face ? face.width * W : faceWidth)
    const learned =
      profile && (!detector || face)
        ? locateBrush(
            pixels,
            W,
            H,
            start,
            face ? face.width * W : faceWidth,
            profile,
          )
        : null
    const truth = (Math.atan2(cap.y - mouth.y, cap.x - mouth.x) * 180) / Math.PI
    const actual = p.kind !== 'empty'
    const marked = p.kind === 'dots'
    const error =
      found && marked ? Math.hypot(found.x - cap.x, found.y - cap.y) : null
    const axisError = axis != null && actual ? angleError(axis, truth) : null
    const data = {
      ...p,
      mouthX: mouth.x,
      mouthY: mouth.y,
      faceWidth,
      capX: actual ? cap.x : null,
      capY: actual ? cap.y : null,
      inFrame: marked
        ? cap.x >= 0 && cap.x < W && cap.y >= 0 && cap.y < H
        : null,
      useFace: !!detector,
      measuredX: measured?.x ?? null,
      measuredY: measured?.y ?? null,
      mouthError: measured
        ? Math.hypot(measured.x - mouth.x, measured.y - mouth.y)
        : null,
      radius: marked ? radius : null,
      foundX: found?.x ?? null,
      foundY: found?.y ?? null,
      error,
      truth: actual ? truth : null,
      axis,
      axisError,
      fitted: !!profile,
      learnedAngle: learned?.angle ?? null,
      learnedError: learned && actual ? angleError(learned.angle, truth) : null,
      learnedScore: learned?.score ?? null,
    }
    ctx.lineWidth = 2
    if (actual) {
      ctx.strokeStyle = '#ffed79'
      ctx.setLineDash([5, 4])
      ctx.beginPath()
      ctx.moveTo(mouth.x, mouth.y)
      ctx.lineTo(cap.x, cap.y)
      ctx.stroke()
      ctx.setLineDash([])
    }
    if (found) {
      ctx.strokeStyle = '#43ffca'
      ctx.beginPath()
      ctx.arc(found.x, found.y, found.r * 5.4, 0, Math.PI * 2)
      ctx.stroke()
    }
    if (axis != null) {
      ctx.strokeStyle = '#ff7af0'
      ctx.beginPath()
      ctx.moveTo(start.x, start.y)
      ctx.lineTo(
        start.x + Math.cos((axis * Math.PI) / 180) * faceWidth * 0.75,
        start.y + Math.sin((axis * Math.PI) / 180) * faceWidth * 0.75,
      )
      ctx.stroke()
    }
    if (learned) {
      ctx.strokeStyle = '#83eaff'
      ctx.beginPath()
      ctx.moveTo(learned.x, learned.y)
      ctx.lineTo(
        learned.x + learned.u * faceWidth * 0.56,
        learned.y + learned.v * faceWidth * 0.56,
      )
      ctx.stroke()
    }
    return data
  }
  return {
    render,
    close() {
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export function summarize(rows) {
  const score = (filter, test) => {
    const selected = rows.filter(filter)
    return selected.length
      ? selected.filter(test).length + ' / ' + selected.length
      : '—'
  }
  return [
    ...(rows[0]?.useFace
      ? [
          [
            'Faces detected',
            score(
              () => true,
              (row) => row.measuredX !== null,
            ),
          ],
        ]
      : []),
    [
      'Cap within one radius',
      score(
        (row) => row.kind === 'dots',
        (row) => row.error !== null && row.error <= row.radius,
      ),
    ],
    [
      'False cap detections',
      score(
        (row) => row.kind !== 'dots',
        (row) => row.foundX !== null,
      ),
    ],
    [
      'Plain brush within 15°',
      score(
        (row) => ['manual', 'electric'].includes(row.kind),
        (row) => row.axisError !== null && row.axisError <= 15,
      ),
    ],
    [
      'Fitted brush within 15°',
      score(
        (r) => ['manual', 'electric'].includes(r.kind),
        (r) => r.learnedError != null && r.learnedError <= 15,
      ),
    ],
    [
      'Fitted false positives',
      score(
        (r) => r.kind === 'empty',
        (r) => r.learnedAngle != null,
      ),
    ],
    [
      'Direction with no brush',
      score(
        (row) => row.kind === 'empty',
        (row) => row.axis !== null,
      ),
    ],
  ]
}
function download(rows) {
  const columns = Object.keys(rows[0])
  const csv = [
    columns.join(','),
    ...rows.map((row) => columns.map((k) => row[k]).join(',')),
  ].join('\n')
  const link = document.createElement('a')
  link.download = 'brushquest-scenes-' + rows[0].seed + '.csv'
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
export function lab(modal) {
  const el = modal.querySelector('.experiment')
  el.innerHTML = `<div class="controls"><label>Seed<input type="number" min="0" max="4294967295" step="1" value="42"></label>
  <select aria-label="Scene type"><option value="">Mixed scenes</option><option value="dots">Dotted cap</option><option value="manual">Manual brush</option><option value="electric">Plain electric</option><option value="empty">No brush</option></select>
  <select aria-label="Room" id="room"><option value="bright">Bright room</option><option value="dim">Dim evening room</option></select>
  <label><input type="checkbox" id="facecheck">Use face detector</label>
  </div><div class="bench"><canvas></canvas><div class="measure"><h3></h3>
  <div class="results"></div><small></small></div></div>
  <div class="key"><span>True direction</span><span>Cap found</span><span>Edge estimate</span><span>Fitted estimate</span></div>
  <div class="controls"><button class="secondary" id="next">Next scene</button><button class="cta" id="batch">Run 60 scenes</button><button class="secondary" id="csv">Save CSV</button></div>
  <label class="scrub" hidden>Review scene<input type="range" min="1" max="1" value="1"></label>
  <p>The cyan line uses a separate upright scan of the synthetic brush. Missing estimates count as misses. The angle test uses the exact mouth position and face size unless you enable face detection. It cannot measure bristle rotation.</p>`
  const get = (s) => el.querySelector(s)
  const sim = simulator(get('canvas'))
  let rows = [],
    running = false,
    closed = false,
    detector,
    raf
  const slider = get('.scrub input'),
    check = get('#facecheck')
  const input = get('input'),
    select = get('select'),
    room = get('#room')
  function render(review = null) {
    if (closed || !el.isConnected || !modal.open) return
    const index = review ?? rows.length
    const p = scenario(
      Number(input.value),
      index,
      select.value || undefined,
      room.value,
    )
    const row = sim.render(p, check.checked ? detector : null)
    if (review === null) rows.push(row)
    slider.max = rows.length
    slider.value = index + 1
    get('.scrub').hidden = rows.length < 2 || running
    get('h3').textContent =
      'Scene ' +
      (index + 1) +
      ' · ' +
      select.querySelector('option[value="' + p.kind + '"]').textContent
    get('.results').innerHTML = summarize(rows)
      .map(
        ([key, value]) =>
          '<div>' + key + ' <strong>' + value + '</strong></div>',
      )
      .join('')
    get('small').textContent =
      (row.error != null
        ? 'Cap error ' + row.error.toFixed(1) + ' px'
        : row.foundX != null
          ? 'False cap detection'
          : 'No cap found') +
      ' · ' +
      (row.axisError !== null
        ? 'Angle error ' + row.axisError.toFixed(1) + '°'
        : row.axis == null
          ? 'No direction'
          : 'False direction')
    if (running) {
      if (rows.length === 60) state(false)
      else
        raf = requestAnimationFrame(() => {
          if (running) render()
        })
    }
  }
  function state(on) {
    cancelAnimationFrame(raf)
    running = on
    get('.scrub').hidden = rows.length < 2 || on
    get('#batch').textContent = on ? 'Stop' : 'Run 60 scenes'
    check.disabled =
      room.disabled =
      input.disabled =
      select.disabled =
      get('#next').disabled =
      get('#csv').disabled =
        on
  }
  function reset() {
    if (!input.value || !input.validity.valid) input.value = 42
    rows = []
    render()
  }
  input.onchange = select.onchange = room.onchange = reset
  get('#next').onclick = () => render()
  slider.oninput = () => render(Number(slider.value) - 1)
  check.onchange = async () => {
    if (check.checked && !detector) {
      state(true)
      get('#batch').disabled = true
      get('#batch').textContent = 'Loading…'
      try {
        const { faceDetector } = await import('./face.js')
        detector = await faceDetector()
        if (closed) {
          detector.close()
          return
        }
      } catch {
        check.checked = false
        get('p').textContent =
          'Face model unavailable. Using the exact simulated mouth position and size.'
      }
      get('#batch').disabled = false
      state(false)
    }
    reset()
  }
  get('#batch').onclick = () => {
    state(!running)
    if (running) reset()
  }
  get('#csv').onclick = () => download(rows)
  modal.addEventListener(
    'close',
    () => {
      closed = true
      cancelAnimationFrame(raf)
      detector?.close()
      sim.close()
    },
    { once: true },
  )
  render()
}
