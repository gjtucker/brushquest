import { test } from 'node:test'
import assert from 'node:assert/strict'
import { framing, ovalWidth, countdown } from './readiness.js'
import { angleError, shaftDirection } from './axis.js'
import { toothbrush, bottomX } from './brush.js'

test('framing follows oval in landscape and portrait', () => {
  for (const aspect of [16 / 9, 4 / 3, 9 / 16]) {
    const width = ovalWidth(aspect)
    const face = { width: width * 0.8, eyes: 0.41, center: 0.5 }
    assert.equal(framing(face, aspect), '')
    assert.ok(framing(null, aspect))
    assert.ok(framing({ ...face, center: 0.19 }, aspect))
    assert.match(framing({ ...face, width: width * 0.25 }, aspect), /closer/)
    assert.match(framing({ ...face, width: width * 1.3 }, aspect), /back/)
  }
})
test('countdown needs a sustained lock and a fresh observation on each step', () => {
  const update = countdown()
  for (let i = 0; i < 500; i += 100) assert.equal(update(i, true), null)
  for (let i = 500; i < 3500; i += 100)
    assert.equal(update(i, true), 3 - Math.floor((i - 500) / 1000))
  assert.equal(update(3500, true), 0)
  assert.equal(update(3600, false), null)
  for (let i = 3700; i < 4400; i += 100) update(i, true)
  assert.equal(update(4500, true), 3)
  assert.equal(update(9000, true), null)
})
test('axis comparison wraps across 180 and blank frames have no estimate', () => {
  assert.equal(angleError(179, -179), 2)
  assert.equal(
    shaftDirection(new Uint8Array(80 * 60 * 4), 80, 60, { x: 30, y: 20 }, 25),
    null,
  )
})
test('all seven raised colored markers are on the bottom hemisphere', () => {
  const dots = toothbrush().children.filter(
    (part) => part.geometry.parameters.radius === 0.097,
  )
  assert.equal(dots.length, 7)
  for (const dot of dots) assert.ok(dot.position.x > bottomX)
})
