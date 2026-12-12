import test from 'node:test'
import assert from 'node:assert/strict'
import { angleError } from './axis.js'
import {
  sampleBrush,
  fitBrush,
  locateBrush,
  guideLength,
  brushSide,
  stablePose,
  followBrush,
} from './plain.js'

function image(w, h, rgb = [82, 56, 65]) {
  const d = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < d.length; i += 4) d.set(rgb, i)
  return d
}
const color = [39, 207, 199]
function upright(w, h, i) {
  const d = image(w, h),
    size = guideLength(w, h)
  for (let y = Math.floor((h - size) / 2); y < (h + size) / 2; y++) {
    const radius = (y < h / 2 ? 0.026 : 0.046) * size
    const cx = w / 2 + Math.sin(i / 4) * (y - h / 2) * 0.045
    for (let x = Math.round(cx - radius); x <= cx + radius; x++)
      d.set(color, 4 * (y * w + x))
  }
  return sampleBrush(d, w, h)
}
const w = 320,
  h = 240
const model = fitBrush(Array.from({ length: 24 }, (_, i) => upright(w, h, i)))
test('scan fits neck and grip across aspect ratios without saving pixels', () => {
  for (const height of [180, 240, 426, 568]) {
    const brush = fitBrush(
      Array.from({ length: 24 }, (_, i) => upright(w, height, i)),
    )
    assert(brush)
    assert(brush.sections[0].radius < brush.sections[2].radius)
    assert.deepEqual(brush.sections[1].rgb, color)
    assert(JSON.stringify(brush).length < 240)
  }
  assert.equal(sampleBrush(image(w, h), w, h), null)
  assert.equal(fitBrush([upright(w, h, 1)]), null)
  assert.equal(fitBrush(Array(20).fill(null)), null)
})
function locate(angle, rgb = color) {
  const d = image(w, h),
    a = (angle * Math.PI) / 180
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 85; j++) {
      const x = Math.round(160 + j * Math.cos(a) - i * Math.sin(a)),
        y = Math.round(124 + j * Math.sin(a) + i * Math.cos(a))
      d.set(rgb, 4 * (y * w + x))
    }
  return locateBrush(d, w, h, { x: 160, y: 124 }, 105, model)
}
test('finds the projected handle on both sides, abstains for unrelated colors and empty frames', () => {
  for (const angle of [-24, 2, 28, 79, 90, 137, 177, 200]) {
    const pose = locate(angle)
    assert(pose)
    assert(angleError(pose.angle, angle) <= 9)
  }
  assert.equal(locate(55, [244, 145, 28]), null)
  assert.equal(
    locateBrush(image(w, h), w, h, { x: 160, y: 120 }, 99, model),
    null,
  )
})
test('side practice handles reversed grips and rejects ambiguity', () => {
  assert.equal(brushSide(143, [150, 90, 20]), 0)
  assert.equal(brushSide(143, [20, 90, 150]), 2)
  assert.equal(brushSide(85, [70, 100, 170]), null)
  assert.equal(brushSide(88, []), null)
  assert.equal(
    stablePose([10, 20, 30, 40, 50, 60, 70, 80].map((angle) => ({ angle }))),
    null,
  )
  assert.equal(
    stablePose([40, 39, 42, 40, 40, 40, 40, 115].map((angle) => ({ angle }))),
    40,
  )
})
test('motion requires several matched frames and clears on occlusion, jumps and stalls', () => {
  const update = followBrush()
  const at = (angle, n) => update({ angle, shift: 0 }, n * 66)
  for (let i = 0; i < 7; i++) assert(!at(21, i))
  assert(!at(29, 7))
  assert(at(33, 8))
  assert(!at(125, 9))
  assert(!update(null, 670))
  assert(!at(28, 11))
  assert(!at(41, 22))
})
