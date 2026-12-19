import { test } from 'node:test'
import assert from 'node:assert/strict'
import { framing, ovalWidth, countdown, lowLight } from './readiness.js'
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
test('a short detector gap holds the countdown, but cannot finish it', () => {
  const step = countdown()
  for (let i = 0; i <= 3400; i += 100) step(i, true, true)
  assert.equal(step(3500, false, true), 1)
  assert.equal(step(3600, false, true), 1)
  assert.equal(step(3700, true, true), 1)
  assert.equal(step(3800, true, true), 0)
})
test('losing the player or opening a modal restarts alignment', () => {
  const step = countdown()
  for (let i = 0; i <= 1800; i += 100) step(i, true, true)
  assert.equal(step(1900, false, true), 2)
  assert.equal(step(2200, true, true), null)
  assert.equal(step(2500, true, true), null)
  assert.equal(step(2700, true, true), 3)
  assert.equal(step(2800, false, false), null)
  assert.equal(step(2900, true, true), null)
})
test('light hint measures the oval even with a backlit background', () => {
  const image = new Uint8ClampedArray(320 * 240 * 4).fill(210)
  assert.equal(lowLight(image, 320, 240), false)
  for (let y = 40; y < 170; y++)
    image.fill(30, 4 * (320 * y + 80), 4 * (320 * y + 240))
  assert.equal(lowLight(image, 320, 240), true)
})
