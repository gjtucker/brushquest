export const layouts = [
  [
    [463, 417],
    [201, 315],
    [764, 278],
    [292, 188],
    [651, 169],
    [477, 156],
  ],
  [
    [471, 422],
    [225, 276],
    [723, 321],
    [320, 165],
    [645, 228],
    [521, 120],
  ],
  [
    [442, 416],
    [231, 320],
    [743, 272],
    [320, 212],
    [639, 168],
    [470, 140],
  ],
  [
    [473, 425],
    [211, 310],
    [742, 311],
    [315, 179],
    [641, 178],
    [475, 121],
  ],
]
// Each island has its own local pin coordinates. Build the world once so
// the camera, hit testing and the bridge drawing share the same geometry.
export function geography(world) {
  const islands = []
  for (const [row, width] of world.rows.entries()) {
    const offset = row
      ? Math.round(104 * Math.sin(world.id * 1.7 + row * 2))
      : 0
    for (let i = 0; i < width; i++) {
      const lane = i - (width - 1) / 2
      const x = offset + lane * (width === 2 ? 1190 : 1070)
      const y =
        -row * 768 +
        (row ? Math.round(64 * Math.sin(row + i * 2 + world.id)) : 0)
      islands.push([x, y])
    }
  }
  const xs = islands.map(([x]) => x),
    ys = islands.map(([, y]) => y)
  const left = Math.min(...xs),
    top = Math.min(...ys)
  const right = Math.max(...xs) + 1000,
    bottom = Math.max(...ys) + 622
  const bounds = { left, right, top, bottom }
  const middle = (c) => [islands[c][0] + 500, islands[c][1] + 284]
  const points = (c) => {
    const [x, y] = islands[c]
    return layouts[c % layouts.length].map(([u, v]) => [x + u, y + v])
  }
  return { islands, bounds, middle, points }
}
const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
export function viewport(port, initial, { islands, bounds, middle }, onMove) {
  const { left, right, top, bottom } = bounds
  const scene = port.querySelector('.terrain'),
    frame = port.parentElement
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  let w,
    h,
    standard,
    small,
    overviewY,
    large,
    scale,
    x,
    y,
    gesture,
    block = false
  const banners = Array.from(port.querySelectorAll('.island-title'))
  const touches = new Map()
  const middleScreen = () => [w / 2, h * 0.485]
  function project(animate = false) {
    const [cx, cy] = middleScreen()
    x = clamp(x, left, right)
    y = clamp(y, top, bottom)
    scene.style.transition =
      animate && !reduced.matches
        ? 'transform 520ms cubic-bezier(.2,.8,.25,1)'
        : 'none'
    scene.style.transform =
      'translate3d(' +
      (cx - x * scale) +
      'px,' +
      (cy - y * scale) +
      'px,0) scale(' +
      scale +
      ')'
    port.classList.toggle('chart', scale < 0.39)
    port.classList.toggle('compact', scale < 0.68)
    banners.forEach((label, i) => {
      const top = cy + (islands[i][1] + 518 - y) * scale
      const hidden = scale >= 0.39 && (top < 104 || top > h - 120)
      if (label.hidden !== hidden) label.hidden = hidden
    })
    port.style.setProperty('--chart-text', clamp(13 / scale, 55, 124) + 'px')
    onMove(x, y, scale, small, large)
  }
  function resize() {
    const overviewActive = scale === small && scale != null
    const ratio = scale / standard || 1
    w = frame.clientWidth
    h = frame.clientHeight
    standard = Math.max(
      0.435,
      Math.min(w / (w < 750 ? 750 : 1110), h / 755, 1.46),
    )
    // Keep both shores between the header controls and the play button.
    const inset = w <= 600 ? 0.16 * h + 64 : 108
    const footer = w <= 790 && h > 580 ? 158 : 132
    overviewY = (inset + h - footer) / 2
    small = Math.min(
      (w - 32) / (right - left),
      Math.max(165, h - inset - footer) / (bottom - top),
      0.37,
    )
    large = Math.max(standard * 1.6, 1.13)
    if (overviewActive) return overview(false)
    scale = clamp(standard * ratio, small, large)
    project()
  }
  function go(pt, k = standard, animate = true) {
    ;[x, y] = pt
    scale = k
    project(animate)
  }
  function overview(animate = true) {
    const offset = (middleScreen()[1] - overviewY) / small
    go([(left + right) / 2, (top + bottom) / 2 + offset], small, animate)
  }
  function zoom(k, px = w / 2, py = h * 0.485) {
    const z = clamp(scale * k, small, large)
    x += (px - w / 2) * (1 / scale - 1 / z)
    y += (py - h * 0.485) * (1 / scale - 1 / z)
    scale = z
    project()
  }
  function cursor(e) {
    const r = frame.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  function pair() {
    const [a, b] = touches.values()
    return b
      ? [
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])),
        ]
      : [...a, 0]
  }
  function anchor() {
    gesture = { start: pair(), x, y, scale }
  }
  port.onpointerdown = (e) => {
    if (e.button !== 0) return
    if (!touches.size) block = false
    touches.set(e.pointerId, cursor(e))
    if (touches.size > 1) block = true
    anchor()
    e.target.setPointerCapture(e.pointerId)
  }
  port.onpointermove = (e) => {
    if (!touches.has(e.pointerId)) return
    touches.set(e.pointerId, cursor(e))
    const [a, b, d] = pair(),
      [u, v, initialDistance] = gesture.start
    if (!block && Math.hypot(a - u, b - v) < 6) return
    block = true
    port.classList.add('panning')
    scale = initialDistance
      ? clamp((gesture.scale * d) / initialDistance, small, large)
      : gesture.scale
    x = gesture.x + (u - w / 2) / gesture.scale - (a - w / 2) / scale
    y = gesture.y + (v - h * 0.485) / gesture.scale - (b - h * 0.485) / scale
    project()
  }
  port.onpointerup =
    port.onpointercancel =
    port.onlostpointercapture =
      (e) => {
        if (!touches.delete(e.pointerId)) return
        if (touches.size) anchor()
        else port.classList.remove('panning')
      }
  port.addEventListener(
    'click',
    (e) => {
      if (e.detail && block) {
        e.stopPropagation()
        e.preventDefault()
        block = false
      }
    },
    true,
  )
  port.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      const [px, py] = cursor(e)
      zoom(
        Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -130, 130) * 0.0028),
        px,
        py,
      )
    },
    { passive: false },
  )
  port.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const dir = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key]
    if (dir) {
      e.preventDefault()
      x += (dir[0] * 85) / scale
      y += (dir[1] * 85) / scale
      project()
    }
    if (e.key === '+' || e.key === '=') zoom(1.3)
    if (e.key === '-') zoom(1 / 1.3)
    if (e.key === 'Home') go(initial)
  }
  port.onfocusin = (e) => {
    if (e.target === port || !e.target.matches(':focus-visible')) return
    // Keep focusable destinations in view without scrolling the page.
    const b = e.target.getBoundingClientRect(),
      r = port.getBoundingClientRect()
    if (
      b.left < r.left ||
      b.right > r.right ||
      b.top < r.top + 60 ||
      b.bottom > r.bottom - 90
    )
      go(middle(+e.target.closest('[data-land]').dataset.land))
  }
  ;[x, y] = initial
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(frame)
  return {
    go,
    overview,
    zoom,
    point(e) {
      const [u, v] = cursor(e)
      return [x + (u - w / 2) / scale, y + (v - h * 0.485) / scale]
    },
    close() {
      observer.disconnect()
    },
  }
}
