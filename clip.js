import { fitBrush, guideLength, sampleBrush } from './plain.js'

// Map the two user-selected points to the same upright pose as the live guide.
export function normalizeClip(ctx, video, head, base) {
  const dx = base.x - head.x,
    dy = base.y - head.y
  const { width: w, height: h } = ctx.canvas
  const length = guideLength(w, h)
  const scale = length / Math.hypot(dx, dy)
  ctx.resetTransform()
  ctx.fillStyle = '#364151'
  ctx.fillRect(0, 0, w, h)
  ctx.translate(w / 2, (h - length) / 2)
  ctx.rotate(Math.PI / 2 - Math.atan2(dy, dx))
  ctx.scale(scale, scale)
  ctx.drawImage(video, -head.x, -head.y)
  return sampleBrush(ctx.getImageData(0, 0, w, h).data, w, h)
}
export function readClip(file, popup, accept) {
  const modal = document.querySelector('dialog')
  popup(
    'Scan a video',
    `<p id="clip-hint">Opening your video on this device…</p>
 <div class="clip-view"><video muted playsinline preload="auto"></video></div>
 <small>Use a steady clip with the whole brush visible in the first three seconds. Video stays on this device.</small>
 <button class="cta" id="fit-clip" disabled>Scan video</button>
 <button class="link" id="clip-reset">Reset points</button>`,
  )
  const view = modal.querySelector('.clip-view')
  const video = view.querySelector('video')
  const hint = modal.querySelector('#clip-hint')
  const start = modal.querySelector('#fit-clip')
  const reset = modal.querySelector('#clip-reset')
  const url = URL.createObjectURL(file)
  let points = [],
    running = false,
    finished = false,
    id,
    timer
  const frames = []
  function release() {
    clearTimeout(timer)
    cancelAnimationFrame(id)
    video.pause()
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
    window.removeEventListener('pagehide', release)
  }
  modal.addEventListener('close', release, { once: true })
  window.addEventListener('pagehide', release, { once: true })
  function fail() {
    running = false
    cancelAnimationFrame(id)
    video.pause()
    clearTimeout(timer)
    hint.textContent =
      'Couldn’t fit the handle. Check your points or try a steadier clip with better contrast.'
    reset.disabled = false
    start.disabled = true
    if (video.readyState) video.currentTime = 0
  }
  function clear() {
    points = []
    frames.length = 0
    start.disabled = true
    start.textContent = 'Scan video'
    hint.textContent = '1 of 2 · Tap the tip of the brush head.'
    view.querySelectorAll('b').forEach((el) => el.remove())
  }
  video.onloadeddata = clear
  video.onerror = () => {
    fail()
    reset.disabled = true
    hint.textContent =
      'This video couldn’t be played. Try a different format or scan live.'
  }
  video.src = url
  reset.onclick = clear
  view.onclick = (e) => {
    if (!video.readyState || running || points.length === 2) return
    const rect = video.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width,
      y = (e.clientY - rect.top) / rect.height
    const point = { x: x * video.videoWidth, y: y * video.videoHeight }
    if (
      points.length &&
      Math.hypot(point.x - points[0].x, point.y - points[0].y) <
        Math.min(video.videoWidth, video.videoHeight) * 0.28
    ) {
      hint.textContent = 'Tap farther away, at the bottom of the handle.'
      return
    }
    points.push(point)
    view.insertAdjacentHTML(
      'beforeend',
      `<b style="left:${100 * x}%;top:${100 * y}%">${points.length}</b>`,
    )
    start.disabled = points.length < 2
    hint.textContent =
      points.length === 1
        ? '2 of 2 · Tap the bottom of the handle.'
        : 'Ready to scan the first three seconds.'
  }
  start.onclick = async () => {
    running = true
    reset.disabled = start.disabled = true
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 240
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    let last = -1
    function analyze() {
      if (!modal.open || !view.isConnected || !running || finished) return
      if (video.readyState >= 2 && video.currentTime - last > 0.05) {
        last = video.currentTime
        const sample = normalizeClip(ctx, video, ...points)
        if (sample) frames.push(sample)
        start.textContent =
          'Scanning… ' +
          Math.min(
            100,
            Math.round((video.currentTime / Math.min(3, video.duration)) * 100),
          ) +
          '%'
      }
      if (video.ended || video.currentTime >= 3) {
        const model = fitBrush(frames)
        if (!model) {
          fail()
          return
        }
        finished = true
        modal.close()
        accept(model)
      } else id = requestAnimationFrame(analyze)
    }
    timer = setTimeout(fail, 12000)
    try {
      await video.play()
      analyze()
    } catch {
      if (modal.open && view.isConnected) fail()
    }
  }
}
