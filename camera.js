import { sight } from './sight.js'
import { wearSrc } from './wearables.js'
import { ovalWidth, framing, lowLight } from './readiness.js'
import { markerDetector } from './tracker.js'
import { brushTrack, steadyFields } from './follow.js'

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
  const grin = document.createElement('img')
  grin.className = 'hat crystal-grin'
  grin.hidden = true
  grin.alt = ''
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
    if (grin.hasAttribute('src')) {
      const width = Math.min(0.24, f.width * 0.54)
      const side = f.center > 0.55 ? -1 : 1
      layers.push({
        img: grin,
        x: Math.max(width / 2, Math.min(1 - width / 2, f.center + side * f.width * 0.79)),
        y: Math.min(0.88, f.eyes + f.width * aspect * 0.43),
        width, height: width * 0.62, anchor: 0.5,
      })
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
  view.append(hat, mask, grin)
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
    detect,
    capSeen = -Infinity
  // Body pose finds the brushing fist, which keeps the brush located while
  // the dotted cap is turned away, and rules out look-alikes across the room.
  let body,
    posed = 0,
    fist = null,
    fistSeen = -Infinity,
    head = null
  let track = brushTrack(),
    brush = track.state(0),
    calm = steadyFields(1.2, 0.5)
  // The fist nearest the mouth, in analysis pixels, if it is close enough
  // to be holding a brush there.
  function nearest(p, w, h) {
    const mouth = face
      ? { x: 1 - face.x, y: face.y, width: face.width }
      : p.head > 0.5 && { ...p.mouth, width: p.ears * 1.15 }
    if (!mouth) return null
    let best = null,
      least = 1.7
    for (const hand of p.hands) {
      if (hand.seen < 0.5) continue
      const d =
        Math.hypot(hand.x - mouth.x, ((hand.y - mouth.y) * h) / w) /
        mouth.width
      if (d < least) {
        least = d
        best = { x: hand.x * w, y: hand.y * h }
      }
    }
    return best
  }
  let lastFrame = -1,
    dimSince = null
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
    const time = performance.now()
    const pixels =
      !timed || time - scanned > 125 ? ctx.getImageData(0, 0, w, h).data : null
    if (pixels && time - scanned > 125) {
      if (lowLight(pixels, w, h)) dimSince ??= time
      else dimSince = null
    }
    const pos = !timed && detect(pixels)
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
          face = calm(f, time)
          position(face, w / h)
        }
      } catch {
        failed = true
        model.close()
        model = null
      }
    }
    let fresh = false
    // Strokes are a few a second, so a hidden cap needs every frame; a cap
    // in view only needs the fist now and then to vouch for it.
    if (body && !timed && time - posed > (pos ? 190 : 60)) {
      posed = time
      try {
        const p = body.read(canvas, time)
        const hand = p && nearest(p, w, h)
        if (hand) {
          fist = hand
          fistSeen = time
          fresh = true
        }
        // The body still shows where the head is when hands and a brush
        // hide too much of the face for the face model.
        head = p && p.head > 0.6 ? p : null
      } catch {
        body.close()
        body = null
      }
    }
    if (head && time - seen > 300 && time - posed < 10) {
      const width = head.ears * 1.15
      seen = time
      face = calm(
        {
          width,
          x: 1 - head.mouth.x,
          y: head.mouth.y,
          eyeSpan: head.eyeSpan * 0.92,
          eyes: head.eyes.y,
          center: 1 - head.eyes.x,
          angle: head.angle,
        },
        time,
      )
      position(face, w / h)
    }
    if (time - seen > 450) face = null
    mask.hidden = !face || !mask.hasAttribute('src')
    hat.hidden = !face || !hat.hasAttribute('src')
    grin.hidden = !face || !grin.hasAttribute('src')
    tracker?.read(ctx, w, h, time - seen < 240 ? face : null, time)
    if (timed) return
    const unit = face ? face.width * w : w * 0.25
    // Between pose readings the last fist still vouches for a cap, but
    // only a new reading may stand in for one.
    brush =
      pos || fresh
        ? track.update(
            time,
            pos || null,
            time - fistSeen < 400 ? fist : null,
            unit,
          )
        : track.state(time)
    if (pos && brush.source === 'cap' && brush.accepted === time) capSeen = time
    const at = brush.position
    // Brush location relative to the mouth, in face widths.
    offset =
      at && face
        ? {
            x: (1 - at.x / w - face.x) / face.width,
            y: ((at.y / h - face.y) * h) / w / face.width,
          }
        : null
    if (at) {
      ring.style.left = (1 - at.x / w) * 100 + '%'
      ring.style.top = (at.y / h) * 100 + '%'
      ring.style.width = Math.max(11, ((at.r * 12) / w) * 100) + '%'
    }
    ring.hidden = !at
    ring.classList.toggle('guess', brush.source === 'hand')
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
        // Optional: without it the cap alone is followed, as before.
        import('./face.js')
          .then((m) => (closed ? null : m.poseDetector()))
          .then((instance) => {
            if (closed) instance?.close()
            else body = instance
          })
          .catch(() => {})
      }
    },
    wear(item) {
      worn = item
      if (item) mask.src = wearSrc(item)
      else mask.removeAttribute('src')
      if (face) position(face, canvas.width / canvas.height)
    },
    grin(src) {
      if (src) grin.src = src
      else grin.removeAttribute('src')
      grin.hidden = !src || !face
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
      offset = null
      capSeen = -Infinity
      track = brushTrack()
      brush = track.state(0)
    },
    get dark() {
      return dimSince != null && performance.now() - dimSince > 900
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
          (performance.now() - capSeen < 265 &&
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
      return !!track.state(performance.now()).position
    },
    get moving() {
      return track.state(performance.now()).moving
    },
    // 'cap' when the dots are in view, 'hand' when the fist stands in.
    get source() {
      return track.state(performance.now()).source
    },
    close() {
      closed = true
      tracker?.close()
      model?.close()
      model = null
      body?.close()
      body = null
      clearInterval(interval)
      stream?.getTracks().forEach((t) => t.stop())
      video.srcObject = null
    },
  }
}
