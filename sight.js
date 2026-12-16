import {
  guideLength,
  sampleBrush,
  locateBrush,
  followBrush,
  brushSide,
} from './plain.js'

// This overlay shares the mirrored video's exact coordinate space.
export function sight(view) {
  const beam = document.createElement('span')
  beam.className = 'shaft-line'
  beam.hidden = true
  view.append(beam)
  let brush,
    hands,
    loading,
    closed = false,
    frame,
    hand,
    handTime = -Infinity,
    follow
  function loadHands() {
    if (loading) return
    loading = import('./face.js')
      .then((m) => (closed ? null : m.handDetector()))
      .then((detector) => {
        if (closed) detector?.close()
        else hands = detector
      })
      .catch(() => {}) // The optical estimate also works without a visible hand.
  }
  function configure(profile) {
    brush = profile
    frame = hand = null
    beam.hidden = true
    follow = followBrush()
    if (profile && profile !== 'scan') loadHands()
  }
  function read(ctx, w, h, face, time) {
    if (!brush) return
    const d = ctx.getImageData(0, 0, w, h).data
    frame = { time }
    if (brush === 'scan') {
      view.style.setProperty('--length', (100 * guideLength(w, h)) / h + '%')
      frame.sample = sampleBrush(d, w, h)
      return
    }
    if (face && hands && time - handTime >= 240) {
      handTime = time
      try {
        hand = hands.read(ctx.canvas, time)
      } catch {
        hands.close()
        hands = null
        hand = null
      }
    }
    const mouth = face && { x: (1 - face.x) * w, y: face.y * h }
    const size = face?.width * w
    const grip = hand && time - handTime < 330 ? hand : null
    const found = face && locateBrush(d, w, h, mouth, size, brush, grip)
    if (!found) {
      follow(null, time)
      beam.hidden = true
      return
    }
    const angle = found.angle + (face.angle * 180) / Math.PI
    const nearGrip =
      grip &&
      Math.abs((grip.x - mouth.x) * found.v - (grip.y - mouth.y) * found.u) <
        size * 0.2 &&
      (grip.x - mouth.x) * found.u + (grip.y - mouth.y) * found.v > size * 0.16
    const pose = {
      angle,
      shift: found.shift,
      hand: nearGrip
        ? { x: (grip.x - mouth.x) / size, y: (grip.y - mouth.y) / size }
        : null,
    }
    frame.angle = angle
    frame.side = brushSide(angle, brush.poses, brush.tolerances)
    frame.moving = follow(pose, time)
    beam.hidden = false
    beam.style.left = 100 * (1 - found.x / w) + '%'
    beam.style.top = (100 * found.y) / h + '%'
    beam.style.width = (100 * size * 0.49) / w + '%'
    beam.style.transform = 'rotate(' + (180 - found.angle) + 'deg)'
    beam.classList.toggle('active', frame.moving)
  }
  return {
    configure,
    read,
    get frame() {
      if (frame && performance.now() - frame.time < 240) return frame
      beam.hidden = true
      return null
    },
    close() {
      closed = true
      hands?.close()
      hands = null
      frame = null
    },
  }
}
