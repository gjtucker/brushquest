import { sight } from './sight.js'
import { eyes } from './journey.js'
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
  let maskId,
    timed = false
  // Image-specific centers of the eye cutouts, in fractions of the full sprite.
  const eyeY = eyes.map((y) => y / 100)
  const eyeDistance = [
    0.413, 0.366, 0.41, 0.42, 0.385, 0.384, 0.375, 0.407, 0.393, 0.406, 0.43,
    0.43, 0.44, 0.43, 0.43, 0.43, 0.42, 0.404, 0.412,
  ]
  function maskScale(f) {
    return f.eyeSpan / eyeDistance[maskId]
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
        const f = model.read(canvas, time)
        if (f) {
          seen = time
          face = f
          if (mask.hasAttribute('src')) {
            mask.style.width = maskScale(f) * 100 + '%'
            mask.style.left = f.center * 100 + '%'
            mask.style.top = f.eyes * 100 + '%'
            mask.style.transformOrigin = '50% ' + eyeY[maskId] * 100 + '%'
            mask.style.transform =
              'translate(-50%,-' +
              eyeY[maskId] * 100 +
              '%) rotate(' +
              f.angle +
              'rad)'
          }
          hat.style.left = f.center * 100 + '%'
          hat.style.top = (f.eyes - (0.15 * f.width * w) / h) * 100 + '%'
          hat.style.width = f.width * 74 + '%'
          hat.style.transform =
            'translate(-50%,-87%) rotate(' + f.angle + 'rad)'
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
    mask(src, id) {
      maskId = id
      if (src) mask.src = src
      else mask.removeAttribute('src')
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
      if (face && !hat.hidden && hat.naturalWidth) {
        const size = 0.74 * face.width * w
        ctx.translate(face.center * w, face.eyes * h - 0.15 * face.width * w)
        ctx.rotate(face.angle)
        ctx.drawImage(hat, -size * 0.5, -size * 0.87, size, size)
      }
      if (face && !mask.hidden && mask.naturalWidth && maskId != null) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        const size = maskScale(face) * w
        ctx.translate(face.center * w, face.eyes * h)
        ctx.rotate(face.angle)
        ctx.drawImage(mask, -size * 0.5, -size * eyeY[maskId], size, size)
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
