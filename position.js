// Match the direction of the handle relative to the mouth in face-width units.
// A child may hold the end on the opposite side of the actual brush head.
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export function matches(offset, anchors, zone) {
  if (!anchors || anchors.length !== 3) return true
  if (!offset) return false
  const errors = anchors.map((a) => distance(offset, a))
  const expected = errors[[0, 1, 2, 2, 1, 0][zone]]
  return expected < 0.58 && expected <= Math.min(...errors) + 0.12
}
export function distinct(anchors, next) {
  return anchors.every((a) => distance(a, next) > 0.17)
}
