import * as T from 'three'
import { toothbrush, bottomX } from './brush.js'

// Distance from center, depth along arch, yaw, crown width, depth and height.
const arch = [
  [0.37, 1.61, 0.09, 0.73, 0.49, 1.03],
  [1.055, 1.44, 0.42, 0.67, 0.54, 0.98],
  [1.61, 1.015, 0.88, 0.72, 0.69, 1.08],
  [1.94, 0.245, 1.37, 0.93, 0.87, 0.9],
  [2.03, -0.77, 1.54, 1.09, 0.99, 0.86],
]
const enamel = new T.Color(0xfffaf1)
const mint = new T.Color(0x49ffd4)
const warm = new T.Color(0xffc554)
const v = (...coords) => new T.Vector3(...coords)
function crown(i) {
  const [, , , w, d, h] = arch[i]
  const geo = new T.BoxGeometry(2, 2, 2, 20, 14, 20)
  const p = geo.attributes.position,
    colors = []
  for (let j = 0; j < p.count; j++) {
    let x = p.getX(j),
      y = p.getY(j),
      z = p.getZ(j)
    // Round the enamel ridges while keeping a dense grid on the biting surface.
    const radius = 0.51
    const clamp = (n) => Math.max(radius - 1, Math.min(1 - radius, n))
    const bend = v(x - clamp(x), y - clamp(y), z - clamp(z)).normalize()
    x = clamp(x) + radius * bend.x
    y = clamp(y) + radius * bend.y
    z = clamp(z) + radius * bend.z
    // Narrow gum line, incisal bevel, canine tip and four molar cusps.
    const top = Math.max(0, y) ** 4
    const grooves =
      Math.exp(-((x + 0.09 * Math.sin(6 * z)) ** 2) * 48) +
      Math.exp(-((z + 0.06 * Math.cos(8 * x)) ** 2) * 56)
    const relief =
      i >= 3
        ? 0.036 - 0.058 * grooves
        : i === 2
          ? 0.13 * (0.6 - Math.abs(x))
          : -0.022 * x * x
    p.setXYZ(
      j,
      x * w * 0.5 * (1 - 0.12 * (y - 0.32) ** 2),
      y * h * 0.5 + top * relief,
      z * d * 0.5 * (1 - (i < 2 ? 0.56 : 0.12) * y * y) + 0.03 * y,
    )
    const light =
      1 -
      0.26 * Math.abs(x) ** 5 -
      0.38 * Math.max(0, -y) ** 2 -
      (i >= 3 ? 0.12 * top * grooves : 0)
    colors.push(light, light * (0.98 + 0.02 * y), light * (0.97 + 0.03 * y))
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  // Blend normals on the six shared seams of the box grid.
  const seams = new Map(),
    normals = geo.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)]
      .map((n) => Math.round(n * 10000))
      .join(',')
    if (!seams.has(key)) seams.set(key, [])
    seams.get(key).push(i)
  }
  for (const list of seams.values()) {
    if (list.length === 1) continue
    const n = v(0, 0, 0)
    list.forEach((i) => n.add(v().fromBufferAttribute(normals, i)))
    n.normalize()
    list.forEach((i) => normals.setXYZ(i, n.x, n.y, n.z))
  }
  return geo
}
function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const part = new T.Mesh(geometry, material)
  part.position.set(x, y, z)
  parent.add(part)
  return part
}
const plastic = (color) =>
  new T.MeshStandardMaterial({ color, roughness: 0.33 })
function shape(level) {
  if (level === 0) return new T.SphereGeometry(0.17, 20, 15)
  if (level === 1) return new T.OctahedronGeometry(0.21)
  const s = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.115 : 0.2
    s[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a))
  }
  return new T.ExtrudeGeometry(s, {
    depth: 0.055,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  })
}
export function mount(host, read, level = 0, onRender) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio))
  const dragon = !!host.skin?.dragon
  const crystal = !!host.teeth
  renderer.domElement.setAttribute('aria-label', '3D brushing demonstration')
  if (dragon) renderer.domElement.dataset.brush = 'dragonfire'
  if (crystal) renderer.domElement.dataset.teeth = 'crystal'
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 50)
  camera.position.z = 18
  scene.add(new T.HemisphereLight(0xfffaff, 0xadbdff, 1.54))
  for (const [x, y, z, intensity, color] of [
    [4, 7, 6, 1.85, 0xfffaf2],
    [-3, 4, -2, 3.6, 0x7eeaff],
    [-5, -3, 4, 1.05, 0xffbbbc],
  ]) {
    const l = new T.DirectionalLight(color, intensity)
    l.position.set(x, y, z)
    scene.add(l)
  }
  const jaws = [],
    teeth = [],
    geos = arch.map((_, i) => crown(i))
  const gum = plastic(0xf66c85)
  const facet = crystal ? new T.OctahedronGeometry(0.22) : null
  const facetMat = crystal ? new T.MeshStandardMaterial({ color: 0x81f8ff, roughness: 0.23, emissive: 0x214b81, flatShading: true }) : null
  for (const sign of [1, -1]) {
    const group = new T.Group()
    scene.add(group)
    jaws.push(group)
    const points = []
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const [x, z, angle, , , h] = arch[i]
        const t = mesh(
          group,
          geos[i],
          new T.MeshStandardMaterial({ vertexColors: true, roughness: crystal ? 0.18 : 0.28, metalness: crystal ? 0.14 : 0 }),
          side * x,
          sign * (0.46 - h * 0.5),
          z,
        )
        t.rotation.order = 'YXZ'
        t.rotation.set(sign === 1 ? 0 : Math.PI, side * angle, 0)
        if (sign === 1) t.scale.z = -1
        const zone =
          (sign === 1 ? 0 : 5) + (i < 2 ? 1 : side === 1 ? 2 : 0) * sign
        if (facet) {
          const jewel = mesh(t, facet, facetMat, 0, -0.1, sign === 1 ? -0.2 : 0.2)
          jewel.scale.set(0.62, 1.08, 0.46)
        }
        teeth.push({ t, zone, i, side, sign, group })
        points[side === 1 ? 5 + i : 4 - i] = v(side * x, sign * 0.58, z)
      }
    }
    const tube = new T.TubeGeometry(
      new T.CatmullRomCurve3(points),
      80,
      0.5,
      24,
      false,
    )
    mesh(group, tube, gum)
    for (const i of [0, 9])
      mesh(
        group,
        new T.SphereGeometry(0.5, 24, 16),
        gum,
        ...points[i].toArray(),
      )
  }
  const brush = toothbrush(host.skin)
  scene.add(brush)
  const loot = []
  for (let i = 0; i < 4; i++)
    loot.push(
      mesh(scene, shape(level), plastic([0x57ddff, 0xff4b95, 0xffc328][level])),
    )
  // One instanced draw for the foam at the bristle tips.
  const foam = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 8),
    new T.MeshPhongMaterial({
      color: 0xbbfaff,
      shininess: 90,
      specular: 0xffffff,
      transparent: true,
      opacity: 0.83,
      depthWrite: false,
    }),
    26,
  )
  const mote = new T.Object3D()
  foam.frustumCulled = false
  scene.add(foam)
  const origins = Array.from({ length: foam.count }, () => ({
    position: v(0, 0, 0),
    cycle: -1,
  }))
  function lather(time, tip, active) {
    foam.visible = !!active && !reduce
    if (!foam.visible) return
    for (let i = 0; i < foam.count; i++) {
      const life = time * 1.85 + i / foam.count
      const fraction = life % 1,
        origin = origins[i]
      if (origin.cycle !== Math.floor(life)) {
        origin.cycle = Math.floor(life)
        origin.position.copy(tip)
      }
      const spin = 2.4 * i + origin.cycle
      mote.position.copy(origin.position)
      mote.position.x += Math.cos(spin) * (0.23 + fraction * 0.47)
      mote.position.y += Math.sin(spin) * 0.25 + fraction * fraction * 0.78
      mote.position.z += 0.14 + fraction * 0.35
      mote.scale.setScalar(
        (0.05 + (0.045 * (i % 4)) / 3) * Math.sin(Math.PI * fraction),
      )
      mote.updateMatrix()
      foam.setMatrixAt(i, mote.matrix)
    }
    foam.instanceMatrix.needsUpdate = true
  }
  const monster = new T.Group()
  const bolt = dragon ? mesh(scene, new T.OctahedronGeometry(0.17), new T.MeshBasicMaterial({ color: 0xffd453 })) : null
  if (dragon) {
    const body = mesh(monster, new T.SphereGeometry(0.32, 14, 10), plastic(0x78cf56))
    body.scale.set(1.2, 0.8, 0.7)
    const eye = new T.SphereGeometry(0.078, 10, 8)
    const dot = new T.SphereGeometry(0.037, 8, 6)
    for (const side of [-1, 1]) {
      mesh(monster, eye, plastic(0xfff7e0), side * 0.11, 0.06, 0.20)
      mesh(monster, dot, plastic(0x30204c), side * 0.11, 0.052, 0.27)
    }
    mesh(monster, new T.SphereGeometry(0.055, 8, 6), plastic(0x30204c), 0, -0.09, 0.21)
    scene.add(monster)
    monster.visible = bolt.visible = false
  }
  const crystalTint = new T.Color(0x91b8ff)
  const gooSpot = v(), sparkStart = v()
  let slimeZone = -1, lastCharge = 0, shotAt = -Infinity
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let previousView = '',
    changedAt = 0
  const oldPose = jaws.map(() => ({ angle: 0, yaw: 0, y: 0 }))
  host.replaceChildren(renderer.domElement)
  let size = 1,
    dirty = true,
    prev = -1,
    frame,
    closed = false
  const resize = new ResizeObserver(() => {
    if (!host.clientWidth || !host.clientHeight) return
    size = host.clientWidth / host.clientHeight
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    dirty = true
  })
  resize.observe(host)
  function draw(now) {
    if (closed) return
    frame = requestAnimationFrame(draw)
    const state = read()
    if (
      !state ||
      document.hidden ||
      (!dirty && (state.paused || now - prev < 33))
    )
      return
    const { zone, surface, time, score } = state
    dirty = false
    prev = now
    if (state.inspecting) {
      if (bolt) bolt.visible = monster.visible = false
      previousView = ''
      for (const o of [...jaws, ...loot, foam]) o.visible = false
      const pitch = (state.turn * Math.PI) / 180
      const axis = v(
        -0.815 * Math.cos(pitch),
        -0.58 * Math.cos(pitch),
        Math.sin(pitch),
      ).normalize()
      const right = v()
        .crossVectors(axis, v(0, 1, 0))
        .normalize()
      const up = v().crossVectors(right, axis)
      brush.quaternion.setFromRotationMatrix(
        new T.Matrix4().makeBasis(axis, up, right),
      )
      brush.scale.setScalar(1)
      brush.position.copy(axis).multiplyScalar(-2)
      const half = Math.max(
        1.16 + 1.02 * Math.cos(pitch),
        (0.82 + 1.64 * Math.cos(pitch)) / size,
      )
      camera.top = half
      camera.bottom = -half
      camera.right = half * size
      camera.left = -camera.right
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
      return
    }
    const top = zone < 3
    const side = [-1, 0, 1, 1, 0, -1][zone]
    const sign = top ? 1 : -1
    const inner = surface === 1,
      biting = surface === 2,
      open = inner || biting
    const zoom = open ? 5.25 : 5.8
    const height = Math.max(zoom, 7.65 / size)
    camera.top = height / 2
    camera.bottom = -height / 2
    camera.right = (height * size) / 2
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    const view = zone + '-' + surface
    if (view !== previousView) {
      changedAt = previousView ? time : time - 1
      previousView = view
      jaws.forEach((jaw, i) => {
        oldPose[i] = {
          angle: jaw.rotation.x,
          yaw: jaw.rotation.y,
          y: jaw.position.y,
        }
      })
      for (const p of origins) p.cycle = -1
    }
    const mix =
      reduce || onRender || state.report
        ? 1
        : T.MathUtils.smoothstep(time - changedAt, 0, 0.46)
    jaws.forEach((jaw, i) => {
      const dir = i === 0 ? 1 : -1
      jaw.visible = !open || dir === sign || mix < 1
      const hide = open && dir !== sign
      const from = oldPose[i]
      jaw.rotation.order = 'XYZ'
      jaw.rotation.set(
        T.MathUtils.lerp(from.angle, -dir * (open && !hide ? 1.14 : 0.18), mix),
        T.MathUtils.lerp(from.yaw, side * (inner ? 0.56 : -0.56), mix),
        0,
      )
      jaw.position.y = T.MathUtils.lerp(
        from.y,
        dir * (hide ? 5 : open ? -0.48 : 0.92),
        mix,
      )
      jaw.updateMatrixWorld()
    })
    const targets = []
    for (const entry of teeth) {
      const { t, zone: z } = entry
      t.material.color.copy(z === zone ? warm : crystal ? crystalTint : enamel)
      if (state.report) {
        t.material.color.copy(state.report[z] >= 8000 ? mint : warm)
      }
      if (z === zone) {
        t.material.color.lerp(mint, score)
        targets.push(entry)
      }
    }
    if (state.report) {
      foam.visible = false
      brush.visible = false
      loot.forEach((item) => (item.visible = false))
      renderer.render(scene, camera)
      return
    }
    const list = targets.sort((a, b) => a.side * (a.i + 1) - b.side * (b.i + 1))
    const phase = (0.5 - 0.499 * Math.cos(time * 1.48)) * (targets.length - 1)
    const a = list[Math.floor(phase)],
      b = list[Math.ceil(phase)],
      u = phase % 1
    const target = a.t.position.clone().lerp(b.t.position, u)
    const angle = T.MathUtils.lerp(a.t.rotation.y, b.t.rotation.y, u)
    const out = v(Math.sin(angle), 0, Math.cos(angle))
    const up = v(0, -sign, 0)
    const normal = biting ? up : out.clone().multiplyScalar(inner ? -1 : 1)
    const depth = T.MathUtils.lerp(arch[a.i][4], arch[b.i][4], u) * 0.47
    const across = v(Math.cos(angle), 0, -Math.sin(angle))
    target.addScaledVector(normal, biting ? 0.46 : depth)
    target.addScaledVector(across, 0.1 * Math.cos(time * 11))
    target.addScaledVector(biting ? out : up, 0.085 * Math.sin(time * 11))
    const jaw = a.group
    brush.position.copy(jaw.localToWorld(target))
    normal.transformDirection(jaw.matrixWorld)
    // Present the handle toward the viewer and away from the arch.
    const handle = inner
      ? up
          .clone()
          .addScaledVector(across, side === 1 ? -1.18 : 1.18)
          .normalize()
      : across.clone().multiplyScalar(side === 1 ? -1 : 1)
    if (!inner && !biting) handle.addScaledVector(up, 0.16).normalize()
    handle.transformDirection(jaw.matrixWorld)
    const y = v().crossVectors(normal, handle).normalize()
    brush.quaternion.setFromRotationMatrix(
      new T.Matrix4().makeBasis(handle.normalize(), y, normal),
    )
    brush.scale.setScalar(0.75 + 0.25 * mix)
    lather(time, brush.position, mix > 0.65 && state.active)
    brush.position.addScaledVector(normal, 0.427 + (1 - mix) * 1.25)
    if (bolt) {
      const play = state.playing && Number.isFinite(score)
      if (zone !== slimeZone) {
        slimeZone = zone
        lastCharge = 0
        shotAt = -Infinity
      }
      const charge = Math.floor((score || 0) * 10 + 0.001)
      if (play && charge > lastCharge) {
        lastCharge = charge
        shotAt = time
        sparkStart.copy(brush.position)
      }
      const progress = Math.max(0, Math.min(1, (time - shotAt) / 0.33))
      const home = list[Math.floor(list.length / 2)]
      gooSpot.copy(home.t.position)
      home.group.localToWorld(gooSpot)
      gooSpot.y -= sign * 0.55
      gooSpot.z += 0.60
      monster.position.copy(gooSpot)
      monster.visible = play && (charge < 10 || (!reduce && progress < 1))
      monster.scale.setScalar((1 - 0.042 * Math.min(9, charge)) * (reduce || !state.active ? 1 : 1 + 0.05 * Math.sin(time * 5)))
      bolt.visible = play && !reduce && progress < 1
      if (bolt.visible) {
        bolt.position.copy(sparkStart).lerp(gooSpot, progress)
        bolt.position.y += Math.sin(Math.PI * progress) * 0.44
        bolt.rotation.set(time * 4, time * 6, time * 2)
      }
    }
    // Include the bottom and its raised markers even at the ends of a stroke.
    const cap = brush.localToWorld(v(bottomX, 0, 0))
    const halfWidth = Math.max(3.05, Math.abs(cap.x) + 0.66)
    const halfHeight = Math.max(
      zoom / 2,
      Math.abs(cap.y) + 0.66,
      halfWidth / size,
    )
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.right = halfHeight * size
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    loot.forEach((item, i) => {
      item.position.set((i - 1.5) * 0.54, 0.046 * Math.sin(time * 3 + i), 3.4)
      item.rotation.y = time * 1.5 + i
      item.scale.setScalar(Math.max(0, Math.min(1, i + 1 - score * 4)))
      item.visible = !open && !state.playing
    })
    renderer.render(scene, camera)
    onRender?.(renderer.domElement)
  }
  frame = requestAnimationFrame(draw)
  return () => {
    if (closed) return
    closed = true
    cancelAnimationFrame(frame)
    resize.disconnect()
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
    })
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
}
