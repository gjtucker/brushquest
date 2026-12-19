// The oval and face checks both use fractions of the uncropped video.
export function ovalWidth(aspect) {
  return Math.min(0.78, 0.55 / aspect)
}
export function framing(face, aspect) {
  if (!face) return 'Center your face in the oval'
  const width = ovalWidth(aspect)
  if (
    Math.abs(face.center - 0.5) > width * 0.26 ||
    Math.abs(face.eyes - 0.41) > width * aspect * 0.31
  )
    return 'Center your face in the oval'
  if (face.width < width * 0.44) return 'Move a little closer'
  if (face.width > width * 1.17) return 'Move back a little'
  return ''
}
// Meter the face area only. Bright tiles at the edge of a dim bathroom
// should not prevent a light hint. Ignore isolated highlights and noise.
export function lowLight(pixels, w, h) {
  let dark = 0,
    samples = 0
  for (let y = Math.floor(h * 0.24); y < h * 0.64; y += 6)
    for (let x = Math.floor(w * 0.32); x < w * 0.68; x += 6) {
      const k = (w * y + x) * 4
      if (pixels[k] + 2 * pixels[k + 1] + pixels[k + 2] < 4 * 64) dark++
      samples++
    }
  return samples > 0 && dark > samples * 0.78
}

// Only a detector dropout can pause a running countdown. A modal, hidden
// page, mode switch or stalled clock always discards it. Never launch while
// paused, or on the first sample back from a gap.
export function countdown() {
  let elapsed = 0,
    last = null,
    seen = null,
    paused = false
  return (time, ready, allowGap = false) => {
    const dt = last == null ? 0 : time - last
    last = time
    if (
      dt > 450 ||
      dt < 0 ||
      (!ready && !allowGap) ||
      (paused && time - seen > 350)
    ) {
      elapsed = 0
      seen = null
      paused = false
    }
    if (!ready) {
      if (!allowGap || elapsed < 450 || time - seen > 350) {
        elapsed = 0
        seen = null
        return null
      }
      paused = true
    } else {
      if (seen != null && !paused) elapsed += dt
      paused = false
      seen = time
    }
    return elapsed < 450
      ? null
      : Math.max(0, 3 - Math.floor((elapsed - 450) / 1000))
  }
}
