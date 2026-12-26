import test from 'node:test'
import assert from 'node:assert/strict'
import { connect, earn, key, link, read } from './snake.js'
import { pack, unpack } from './passport.js'
import { migrate } from './family.js'
const box = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}
const player = () => ({ history: [] })
const day = (d, h) => new Date(2026, 11, d, h).getTime()
const brush = (store, p, at) => {
  p.history.push({ date: at, stars: 6 })
  return earn(store, p, at)
}
test('brushing writes nothing for Snake Clash until a parent turns it on', () => {
  const store = box(), p = player()
  assert.equal(brush(store, p, day(1, 8)), false)
  assert.equal(store.getItem(key), null)
})
test('two brushes a day each earn a gift, a third does not', () => {
  const store = box(), p = player()
  connect(store, p, true)
  assert.equal(read(store).earned, 1)
  assert.equal(brush(store, p, day(1, 8)), true)
  assert.equal(brush(store, p, day(1, 20)), true)
  assert.equal(brush(store, p, day(1, 21)), false)
  assert.equal(brush(store, p, day(2, 8)), true)
  assert.equal(read(store).earned, 4)
})
test('switching off and on again keeps the counter and adds no gift', () => {
  const store = box(), p = player()
  connect(store, p, true)
  const { id } = read(store)
  connect(store, p, false)
  assert.equal(brush(store, p, day(1, 8)), false)
  connect(store, p, true)
  assert.deepEqual(read(store), { id, earned: 1 })
})
test('the counter keeps the format Snake Clash reads', () => {
  const store = box()
  // the same line is checked in Snake Clash's brush.test.ts
  store.setItem(key, '{"id":"abc","earned":3}')
  assert.deepEqual(read(store), { id: 'abc', earned: 3 })
  assert.equal(earn(store, { snakeGifts: true, history: [{ date: 1 }] }, 1), true)
  assert.equal(store.getItem(key), '{"id":"abc","earned":4}')
})
test('the link carries the counter for home-screen apps', () => {
  const store = box()
  assert.equal(link(store), '../snakeclash/')
  // the same link is checked in Snake Clash's brush.test.ts
  store.setItem(key, '{"id":"abc","earned":3}')
  assert.equal(link(store), '../snakeclash/#brush=abc.3')
})
test('damaged or blocked storage never breaks a session', () => {
  const no = () => {
    throw new Error('blocked')
  }
  const p = { snakeGifts: true, history: [{ date: 1 }] }
  assert.equal(earn({ getItem: no, setItem: no }, p, 1), false)
  const store = box()
  store.setItem(key, '{')
  assert.equal(earn(store, p, 1), true)
  assert.equal(read(store).earned, 1)
})
test('progress links do not carry the switch', () => {
  const data = { history: [] }
  migrate(data)
  data.children[0].snakeGifts = true
  assert.equal(unpack(pack(data.children[0])).snakeGifts, undefined)
})
