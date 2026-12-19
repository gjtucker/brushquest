import test from 'node:test'
import assert from 'node:assert/strict'
import { steady, brushTrack } from './follow.js'

const unit = 70
function run(track, seconds, reading, from = 0) {
  let state
  for (let t = from; t < from + seconds * 1000; t += 66)
    state = track.update(t, ...reading(t / 1000), unit)
  return state
}
const jitter = (i) => Math.sin(i * 91.7) * 0.4
test('smoothing removes jitter but keeps up with a stroke', () => {
  const f = steady()
  let worst = 0
  for (let i = 0; i < 60; i++)
    worst = Math.max(worst, Math.abs(f(100 + jitter(i), i * 66) - 100))
  assert.ok(worst < 0.41)
  const g = steady()
  let out
  for (let i = 0; i < 30; i++) out = g(i * 4, i * 66)
  assert.ok(Math.abs(out - 29 * 4) < 6)
})
test('a still cap is visible but not moving', () => {
  const s = run(brushTrack(), 3, (t) => [
    { x: 150 + jitter(t * 15), y: 90 + jitter(t * 15 + 3), r: 2 },
    null,
  ])
  assert.ok(s.position && !s.moving && s.source === 'cap')
})
test('small scrubbing strokes count as moving', () => {
  const s = run(brushTrack(), 3, (t) => [
    { x: 150 + 4 * Math.sin(t * 16.4), y: 90, r: 2 },
    null,
  ])
  assert.ok(s.moving)
})
test('a stray detection across the room is ignored', () => {
  const track = brushTrack()
  run(track, 2, () => [
    { x: 150, y: 90, r: 2 },
    { x: 130, y: 100 },
  ])
  const s = track.update(
    2000,
    { x: 300, y: 20, r: 2 },
    { x: 130, y: 100 },
    unit,
  )
  assert.ok(Math.abs(s.position.x - 150) < 3)
  assert.ok(!s.moving)
})
test('the fist carries on when the dots turn away', () => {
  const track = brushTrack()
  const hand = (t) => ({ x: 130 + 4 * Math.sin(t * 16.4), y: 100 })
  run(track, 2, (t) => [{ x: hand(t).x + 20, y: 90, r: 2 }, hand(t)])
  const s = run(track, 2, (t) => [null, hand(t)], 2000)
  assert.equal(s.source, 'hand')
  assert.ok(s.moving)
  assert.ok(Math.abs(s.position.x - 150) < 8 && Math.abs(s.position.y - 90) < 3)
  const still = run(track, 2, () => [null, { x: 130, y: 100 }], 4000)
  assert.ok(still.position && !still.moving)
})
test('the track ends when nothing is seen', () => {
  const track = brushTrack()
  run(track, 1, () => [{ x: 150, y: 90, r: 2 }, null])
  assert.equal(run(track, 1, () => [null, null], 1000).position, null)
})
test('switching between cap and hand keeps small strokes without inventing motion', () => {
  for (const stroke of [0, 5]) {
    const track = brushTrack()
    const state = run(track, 3, (t) => {
      const x = stroke * Math.sin(t * 14)
      return [
        Math.round((t * 1000) / 66) % 3 === 0
          ? { x: 120 + x, y: 100, r: 3 }
          : null,
        { x: 95 + x, y: 108 },
      ]
    })
    assert.equal(state.moving, !!stroke)
  }
})
