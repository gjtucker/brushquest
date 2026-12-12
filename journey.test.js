import test from 'node:test'
import assert from 'node:assert/strict'
import {
  worlds,
  brushes,
  masks,
  trip,
  progressOf,
  prizeAt,
  gear,
} from './journey.js'
test('only the next island gives credit, even after replaying or playing a free game', () => {
  const player = { history: [{}, { stage: 0 }, { stage: null }, { stage: 3 }] }
  assert.equal(progressOf(player), 1)
  player.history.push({ stage: 1 }, { stage: 1 })
  assert.equal(progressOf(player), 2)
})
test('each island covers all zones and each world awards a mask and brush', () => {
  const player = { history: [] }
  for (const w of worlds) {
    const modes = new Set()
    for (let i = 0; i < 4; i++) {
      const n = w.id * 4 + i,
        stop = trip(n)
      assert.deepEqual([...stop.order].sort(), [0, 1, 2, 3, 4, 5])
      modes.add(stop.finale ? 'mix' : stop.game)
      player.history.push({ stage: n })
      assert.equal(progressOf(player), n + 1)
    }
    assert.equal(modes.size, 4)
    assert.equal(prizeAt(w.id * 4 + 1), masks[w.id])
    assert.equal(prizeAt(w.id * 4 + 4), brushes[w.id + 2])
  }
  assert.equal(progressOf(player), 36)
})
test('equipment is checked against individual history', () => {
  const a = { history: [], brush: 2, mask: 0 }
  const b = { history: [{}, {}, {}, {}], brush: 2, mask: 0 }
  assert.equal(gear(a, 'mask'), null)
  assert.equal(gear(a, 'brush'), brushes[0])
  assert.equal(gear(b, 'mask'), masks[0])
  assert.equal(gear(b, 'brush'), brushes[2])
})
test('each of the 36 route and challenge combinations is distinct', () => {
  const seen = new Set()
  for (let i = 0; i < 36; i++) {
    const t = trip(i)
    seen.add(t.order.join('') + (t.finale ? 'mix' : t.game))
  }
  assert.equal(seen.size, 36)
})
