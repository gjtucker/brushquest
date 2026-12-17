import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buy, gear, dragonBrush, crystalTeeth, upgrade } from './journey.js'
import { pack, unpack } from './passport.js'

test('fantasy gear is paid once, equipped separately and shares without a camera preference', () => {
  const p = { history: [] }
  upgrade(p)
  p.coins = 30
  assert.equal(gear(p, 'teeth'), null)
  assert(buy(p, dragonBrush))
  assert(buy(p, crystalTeeth))
  assert.equal(p.coins, 5)
  assert.equal(buy(p, dragonBrush), false)
  p.brush = dragonBrush.id
  p.teeth = crystalTeeth.id
  p.crystalAR = true
  const copy = unpack(pack(p))
  assert.equal(gear(copy, 'brush'), dragonBrush)
  assert.equal(gear(copy, 'teeth'), crystalTeeth)
  assert.equal(copy.crystalAR, undefined)
  p.teeth = null
  assert.equal(gear(unpack(pack(p)), 'teeth'), null)
})
test('existing Dragon Ridge demo link still imports', () => {
  const p = unpack('ASgAAzYAA__gE2IAB4AAPSiAGqgAVbVe')
  assert.equal(p.coins, 40)
  assert.equal(gear(p, 'teeth'), null)
})
