import test from 'node:test'
import assert from 'node:assert/strict'
import { matches, distinct } from './position.js'
import { migrate, summary } from './family.js'
import { collect, most, starsFor } from './games.js'
test('migrates old history and counts missing sessions after profile creation', () => {
  const now = new Date(2026, 5, 4, 16)
  const data = {
    history: [{ date: new Date(2026, 5, 2, 11).getTime(), stars: 6 }],
  }
  migrate(data)
  assert.equal(data.children[0].history[0].stars, 6)
  assert.deepEqual(
    summary(data.children[0], now).map((day) => day.missed),
    [null, null, null, null, 1, 2, 0],
  )
})
test('calibrated handle checks respect reversed grip and face loss', () => {
  const points = [
    { x: 0.55, y: 0.2 },
    { x: 0, y: 0.31 },
    { x: -0.46, y: 0.32 },
  ]
  assert(!distinct(points, points[1]))
  assert(matches(points[0], points, 0))
  assert(matches(points[0], points, 5))
  assert(!matches(points[0], points, 1))
  assert(!matches(null, points, 4))
  assert(matches(null, [], 3))
})
test('a full round fills all sixty, with slack for pauses, and nothing without valid brushing', () => {
  for (const [share, expected] of [
    [1, most],
    [0.8, most],
    [0.5, 36],
    [0, 0],
  ]) {
    const s = { collected: 0, tracking: true, zoneMs: 20000 }
    for (let z = 0; z < 6; z++)
      for (let t = 0; t < 20000; t += 100)
        collect(s, z, 100, t < 20000 * share)
    assert.equal(s.collected, expected)
    assert.equal(starsFor(s.collected), Math.round(expected / 10))
  }
})
test('the timer alone fills each zone just before it ends', () => {
  const s = { collected: 0, tracking: false, zoneMs: 15000 }
  for (let t = 0; t < 14000; t += 100) collect(s, 0, 100, true)
  assert.equal(s.collected, 9)
  for (let t = 14000; t < 14500; t += 100) collect(s, 0, 100, true)
  assert.equal(s.collected, 10)
})
