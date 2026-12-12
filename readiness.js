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
// A lost face or brush, background tab, modal or stalled camera must
// not turn into a completed countdown on the next tick.
export function countdown() {
  let since = null,
    last = null
  return (time, ready) => {
    if (!ready || time - last > 450) since = null
    last = time
    if (!ready) return null
    since ??= time
    const elapsed = time - since - 450
    return elapsed < 0 ? null : Math.max(0, 3 - Math.floor(elapsed / 1000))
  }
}
