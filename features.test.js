import test from 'node:test'
import assert from 'node:assert/strict'
import { matches, distinct } from './position.js'
import { migrate, summary } from './family.js'
import { collect } from './games.js'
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
test('each challenge awards 24 items for a complete round, none without valid motion', () => {
  for (const game of [0, 1, 2])
    for (const valid of [true, false]) {
      const s = { game, collected: 0, tracking: true }
      for (let z = 0; z < 6; z++)
        for (let t = 0; t < 20000; t += 100)
          collect(s, z, t < 8000 ? 0 : t < 15000 ? 1 : 2, t, 100, valid)
      assert.equal(s.collected, valid ? 24 : 0)
    }
})
test('gem game requires separate brushing surfaces, streak game resets after an interruption', () => {
  for (const [game, expected] of [
    [0, 2],
    [1, 1],
    [2, 0],
  ]) {
    const s = { game, collected: 0, tracking: true }
    for (let t = 0; t < 6000; t += 100)
      collect(s, 0, 0, t, 100, t < 2100 || t > 3900)
    assert.equal(s.collected, expected)
  }
})
