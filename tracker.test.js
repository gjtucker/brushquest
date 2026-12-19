import test from 'node:test'
import assert from 'node:assert/strict'
import { markerDetector } from './tracker.js'

const w = 320,
  h = 240
const detect = markerDetector(w, h)
function sample({
  x = 150,
  y = 120,
  size = 1,
  base = true,
  dots = 4,
  light = 1,
} = {}) {
  const buffer = new Uint8ClampedArray(w * h * 4)
  const circles = [
    [0, 0, 24, base ? [224, 53, 46] : [184, 136, 116]],
    [-10, -8, 5, [13, 164, 218]],
    [10, -8, 5, [245, 213, 3]],
    [10, 8, 5, [134, 96, 202]],
    [-10, 8, 5, [52, 173, 66]],
  ]
  for (const [dx, dy, r, color] of circles.slice(0, dots + 1)) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) {
        if (
          (i - x - size * dx) ** 2 + (j - y - size * dy) ** 2 <=
          (r * size) ** 2
        )
          buffer.set(
            color.map((c) => c * light),
            (i + j * w) * 4,
          )
      }
  }
  return buffer
}
test('locates colored dots at different sizes, positions and light levels', () => {
  for (const size of [0.4, 0.7, 1, 1.5]) {
    for (const x of [53, 150, 241]) {
      const marker = detect(sample({ size, x, light: 0.7 }))
      assert.ok(
        marker && Math.abs(marker.x - x) < 2 && Math.abs(marker.y - 120) < 2,
      )
    }
  }
})
test('accepts two visible dots on the cap', () =>
  assert.ok(detect(sample({ dots: 2 }))))
test('rejects single dots, plain red and dots without red', () => {
  for (const config of [{ dots: 0 }, { dots: 1 }, { base: false }])
    assert.equal(detect(sample(config)), null)
})
test('a dim marker needs colored dots on a red shell', () => {
  for (const size of [0.6, 1, 1.5]) {
    assert.ok(detect(sample({ size, light: 0.28 })))
    assert.equal(detect(sample({ size, light: 0.28, base: false })), null)
  }
})
