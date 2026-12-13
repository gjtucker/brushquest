import { sight } from './sight.js'
import { wearSrc } from './wearables.js'
import { ovalWidth, framing } from './readiness.js'
import { markerDetector } from './tracker.js'

export function camera(view) {
  const video = view.querySelector('video')
  const ring = view.querySelector('.ring')
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const hat = document.createElement('img')
  hat.className = 'hat'
  hat.hidden = true
  hat.alt = ''
  const mask = document.createElement('img')
  mask.className = 'hat'
  mask.hidden = true
  mask.alt = ''
  let worn,
    timed = false
  // Live video and saved photos share the same eye-relative placement.
  function outfit(f, aspect) {
    const layers = []
    if (hat.hasAttribute('src')) {
      // A companion rides beside headgear so the two do not cover each other.
      const side = worn && !['Mask', 'Face paint'].includes(worn.kind)
      layers.push({
        img: hat,
        x: f.center + (side ? 0.58 : 0) * f.width,
        y: f.eyes + (side ? 0.13 : -0.15) * f.width * aspect,
        width: f.width * (side ? 0.4 : 0.74),
        anchor: 0.87,
      })
    }
    if (worn) {
      const { span, anchor } = worn
      const width = f.eyeSpan / span
      // Allow tall hats to fit in the available space above the eyes.
      // Keep their brim width even when the camera is in landscape.
      const height =
        worn.kind === 'Hat'
          ? Math.max(
              0.7 * width,
              Math.min(width, (f.eyes - 0.025) / (aspect * anchor)),
            )
          : width
      layers.push({ img: mask, x: f.center, y: f.eyes, width, height, anchor })
    }
    return layers
  }
  function position(f, aspect) {
    for (const { img, x, y, width, height = width, anchor } of outfit(
      f,
      aspect,
    )) {
      img.style.aspectRatio = String(width / height)
      img.style.objectFit = 'fill'
      img.style.width = width * 100 + '%'
      img.style.left = x * 100 + '%'
      img.style.top = y * 100 + '%'
      img.style.transformOrigin = '50% ' + anchor * 100 + '%'
      img.style.transform =
        'translate(-50%,-' + anchor * 100 + '%) rotate(' + f.angle + 'rad)'
    }
  }
  view.append(hat, mask)
  let tracker
  let face,
    model,
    failed = false,
    scanned = 0,
    seen = -Infinity,
    offset
  let closed = false,
    stream,
    interval,
    previous,
    detect,
    lastSeen = -Infinity,
    lastMoved = -Infinity
  let lastFrame = -1
  function scan() {
    if (video.readyState < 2 || document.hidden || !stream.active) return
    const w = 320,
      h = Math.round((video.videoHeight * w) / video.videoWidth)
    if (!w || !h || video.paused || video.currentTime === lastFrame) return
    lastFrame = video.currentTime
    if (canvas.height !== h || !detect) {
      canvas.width = w
      canvas.height = h
      detect = markerDetector(w, h)
      view.style.setProperty('--oval', ovalWidth(w / h) * 100 + '%')
      view.style.setProperty('--ratio', video.videoWidth / video.videoHeight)
    }
    ctx.drawImage(video, 0, 0, w, h)
    const pos = !timed && detect(ctx.getImageData(0, 0, w, h).data)
    const time = performance.now()
    if (model && time - scanned > 125) {
      scanned = time
      try {
        // Stay with the player when someone else walks into view.
        const f = model.read(
          canvas,
          time,
          pos
            ? { x: pos.x / w, y: pos.y / h }
            : face && { x: 1 - face.x, y: face.y },
        )
        if (f) {
          seen = time
          face = f
          position(f, w / h)
        }
      } catch {
        failed = true
        model.close()
        model = null
      }
    }
    if (time - seen > 450) face = null
    mask.hidden = !face || !mask.hasAttribute('src')
    hat.hidden = !face || !hat.hasAttribute('src')
    tracker?.read(ctx, w, h, time - seen < 240 ? face : null, time)
    if (pos) {
      // Marker location relative to the mouth, in face widths.
      offset = face
        ? {
            x: (1 - pos.x / w - face.x) / face.width,
            y: ((pos.y / h - face.y) * h) / w / face.width,
          }
        : null
      if (previous && time - lastSeen < 250) {
        const delta = Math.hypot(pos.x - previous.x, pos.y - previous.y)
        if (delta > Math.max(1.4, pos.r * 0.42) && delta < pos.r * 15)
          lastMoved = time
      }
      lastSeen = time
      previous = pos
      ring.style.left = (1 - pos.x / w) * 100 + '%'
      ring.style.top = (pos.y / h) * 100 + '%'
      ring.style.width = Math.max(11, ((pos.r * 12) / w) * 100) + '%'
      ring.hidden = false
    } else if (time - lastSeen > 300) ring.hidden = true
  }
  return {
    async open() {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 24 },
        },
        audio: false,
      })
      if (closed) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      video.srcObject = stream
      await video.play()
      if (!closed) {
        interval = setInterval(scan, 66)
        import('./face.js')
          .then((m) => (closed ? null : m.faceDetector()))
          .then((instance) => {
            if (closed) instance?.close()
            else model = instance
          })
          .catch(() => {
            failed = true
          })
      }
    },
    wear(item) {
      worn = item
      if (item) mask.src = wearSrc(item)
      else mask.removeAttribute('src')
      if (face) position(face, canvas.width / canvas.height)
    },
    costume(src) {
      if (src) hat.src = src
      else hat.removeAttribute('src')
    },
    trackBrush(profile) {
      if (profile) tracker ??= sight(view)
      tracker?.configure(profile)
    },
    get observation() {
      return tracker?.frame
    },
    set timed(value) {
      timed = value
      ring.hidden = true
      previous = offset = null
      lastSeen = lastMoved = -Infinity
    },
    get framing() {
      return framing(this.hasFace ? face : null, canvas.width / canvas.height)
    },
    get ready() {
      // Require recent observations of both targets. A cap far away
      // from the mouth can be a background object.
      return (
        !this.framing &&
        performance.now() - seen < 300 &&
        (timed ||
          (performance.now() - lastSeen < 215 &&
            offset &&
            Math.hypot(offset.x, offset.y) < 1.55))
      )
    },
    get offset() {
      return this.visible && face ? offset : null
    },
    get effects() {
      return failed ? 'unavailable' : model ? 'ready' : 'loading'
    },
    get hasFace() {
      return !!face && performance.now() - seen < 450
    },
    photo(preview = false) {
      const picture = document.createElement('canvas')
      const w = (picture.width = video.videoWidth),
        h = (picture.height = video.videoHeight)
      const ctx = picture.getContext('2d')
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(video, 0, 0)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      if (face)
        for (const { img, x, y, width, height = width, anchor } of outfit(
          face,
          w / h,
        )) {
          if (img.hidden || !img.complete || !img.naturalWidth) continue
          const size = width * w
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.translate(x * w, y * h)
          ctx.rotate(face.angle)
          ctx.drawImage(
            img,
            -size * 0.5,
            -height * w * anchor,
            size,
            height * w,
          )
        }
      ctx.resetTransform()
      if (preview) return picture
      const a = document.createElement('a')
      a.href = picture.toDataURL('image/png')
      a.download = 'BrushQuest.png'
      a.click()
    },
    get visible() {
      return performance.now() - lastSeen < 330
    },
    get moving() {
      return this.visible && performance.now() - lastMoved < 360
    },
    close() {
      closed = true
      tracker?.close()
      model?.close()
      model = null
      clearInterval(interval)
      stream?.getTracks().forEach((t) => t.stop())
      video.srcObject = null
    },
  }
}
