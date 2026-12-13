import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import {
  worlds,
  worldGear,
  brushes,
  masks,
  trip,
  progressOf,
  treasure,
  gear,
  owns,
  buy,
  upgrade,
  completed,
  accessible,
  baseFor,
  nextStage,
  nextRegions,
  requiredStops,
  length,
  stops,
  chapters,
} from './journey.js'
import { award, duration, adjust, daysFor, streak } from './habits.js'
import { quest, claim, discover } from './relics.js'
import { wearSrc } from './wearables.js'
import { migrate } from './family.js'
import { chestArt, chestColors } from './magic.js'

test('each world has its own ground, atlas thumbnail and landmarks', () => {
  const used = new Set()
  for (const w of worlds) {
    assert.equal(w.ground, './art/land' + w.id + '.webp')
    assert.equal(w.thumbnail, './art/atlas' + w.id + '.webp')
    assert.equal(w.landmarks.length, w.id ? 3 : 0)
    for (const [i, place] of w.landmarks.entries()) {
      assert(!used.has(place), 'reused landmark ' + place)
      used.add(place)
      if (w.id >= 9) assert.equal(place, 3 * w.id + i)
    }
  }
})

test('each chest color has a closed and an open sprite', () => {
  const open = ['sky4', 'open1', 'open2']
  assert.equal(chestColors.length, open.length)
  for (const [i, name] of open.entries()) {
    for (const [revealed, sprite] of [[false, 'chest' + i], [true, name]]) {
      const file = './art/' + sprite + '.webp'
      assert(chestArt(i, revealed).includes(file))
      assert(existsSync('public/' + file), file)
    }
  }
})

const fresh = () => {
  const p = { history: [] }
  upgrade(p)
  return p
}
test('a year of distinct reachable trips, with all six prompts, complete art and matching shop items', () => {
  const done = new Set(),
    names = new Set()
  assert(length >= 732)
  for (const w of worlds) {
    assert.equal(masks[w.mask].world, w.id)
    assert.equal(brushes[w.brush].world, w.id)
    for (const a of [
      w.background,
      w.ground,
      w.thumbnail,
      'mask' + w.mask + '.webp',
      'art/baby' + w.id + '.webp',
      'art/drop' + w.id + '.webp',
      ...w.landmarks.map((i) => 'art/place' + i + '.webp'),
    ])
      assert(existsSync('public/' + a), a)
    for (let i = 0; i < 18; i++)
      assert(existsSync('public/guide/' + (w.brush * 18 + i) + '.webp'))
    for (let ch = 0; ch < chapters.length; ch++) {
      const base = baseFor(w.id, ch)
      for (let j = 0; j < stops; j++) {
        const n = nextStage(done, base)
        assert(accessible(done, n))
        const t = trip(n)
        assert.deepEqual([...t.order].sort(), [0, 1, 2, 3, 4, 5])
        names.add(t.name)
        done.add(n)
      }
      assert.equal(nextStage(done, base), undefined)
    }
  }
  assert.equal(done.size, length)
  assert.equal(names.size, length)
})
test('either route opens the chest and next chapter, optional stops remain available', () => {
  for (const side of [1, 2]) {
    const done = new Set([0])
    assert(accessible(done, 1) && accessible(done, 2))
    assert(!accessible(done, 5))
    done.add(side)
    assert.equal(nextStage(done, 0, side), side + 2)
    done.add(side + 2)
    assert.equal(nextStage(done, 0, side + 2), 5)
    assert(accessible(done, side * stops))
    assert(!accessible(done, (3 - side) * stops))
    done.add(5)
    assert(accessible(done, 6))
    assert.equal(nextStage(done, 0, 5), 3 - side)
  }
})
test('old gear and progress migrate once, with replays and free games kept separate', () => {
  const p = {
    history: [
      {},
      { stage: 1 },
      { stage: 1 },
      { stage: null },
      { stage: 2 },
      { stage: 3 },
    ],
    mask: 0,
    brush: 2,
  }
  const data = { children: [p], pin: 'old', salt: 'old' }
  migrate(data)
  migrate(data)
  assert.equal(data.pin, undefined)
  assert.equal(progressOf(p), 4)
  assert.deepEqual([...completed(p)], [0, 1, 3, 5])
  assert.equal(gear(p, 'mask'), masks[0])
  assert.equal(gear(p, 'brush'), brushes[2])
  assert.equal(p.coins, 36)
  assert.equal(p.mapBase, baseFor(1, 0))
})
test('one payment per purchase, no duplicate gifts, per-player balances', () => {
  const p = fresh(),
    q = fresh()
  const it = brushes[2]
  assert(!buy(p, it))
  const { gift, coins } = treasure(p, worlds[0], true, false, () => 0)
  assert.equal(coins, 2)
  assert.equal(gift, masks[0])
  assert.equal(p.coins, 2)
  assert.equal(treasure(p, worlds[0], false, true, () => 0.999).coins, 22)
  assert.equal(treasure(p, worlds[0], false, false, () => 0).gift, masks[19])
  p.coins = it.price
  assert(buy(p, it))
  assert(owns(p, it) && !owns(q, it))
  assert(!buy(p, it))
  assert.equal(p.coins, 0)
  assert.equal(q.coins, 0)
  p.owned = masks.map((m) => 'mask' + m.id)
  assert.equal(treasure(p, worlds[0], false, false, () => 0).gift, null)
})
test('local vacation dates repair streaks across year boundaries and clear independently', () => {
  const p = fresh(),
    now = new Date(2026, 0, 3, 10)
  assert.equal(duration(p), 20)
  assert.equal(duration({ seconds: 25 }), 25)
  assert.equal(duration({ seconds: 30 }), 30)
  assert.equal(duration({ seconds: -1 }), 20)
  p.history.push({ date: new Date(2025, 11, 30, 10).getTime() })
  assert(adjust(p, '2025-12-31', '2026-01-02', 2, now))
  assert.equal(streak(p, now), 4)
  assert.equal(p.history.length, 1)
  assert.equal(p.coins, 0)
  assert.equal(daysFor(p).get('2026-01-01'), 2)
  assert(!adjust(p, '2026-01-01', '2026-01-04', 2, now))
  assert(!adjust(p, '2026-01-02', '2026-01-01', 2, now))
  assert(adjust(p, '2025-12-30', '2026-01-01', 0, now))
  assert.equal(streak(p, now), 1)
  assert.equal(daysFor(p).get('2025-12-30'), 1)
  assert(award(p).length)
  assert.deepEqual(award(p), [])
})
test('both sides of the world can lead to the finale in any world', () => {
  for (const w of worlds) {
    const base = baseFor(w.id, 0)
    for (const [first, upper] of [
      [1, 3],
      [1, 4],
      [2, 4],
      [2, 5],
    ]) {
      const done = new Set([base, base + first])
      for (const c of [first, upper, 6]) {
        for (const i of [0, 2, 4, 5]) {
          const n = baseFor(w.id, c) + i
          assert(accessible(done, n))
          done.add(n)
        }
        assert(
          nextRegions(done, w.id, c).every((dest) =>
            accessible(done, baseFor(w.id, dest)),
          ),
        )
      }
    }
    for (let i = 0; i < 42; i++) {
      const sources = requiredStops(base + i)
      if (i) assert(sources.length)
      assert(sources.every((n) => n >= base && n < base + i))
    }
  }
})
test('past chapter-by-chapter saves keep all earned entrances', () => {
  const done = new Set()
  for (let c = 0; c < chapters.length; c++) {
    assert(accessible(done, baseFor(0, c)))
    done.add(baseFor(0, c) + 5)
  }
})
test('a companion hunt is independent for each player and world and pays once', () => {
  const p = fresh(),
    q = fresh()
  assert(!claim(p, 0))
  for (const c of quest(p, 0).islands) {
    assert(discover(p, 0, c))
    assert(!discover(p, 0, c))
  }
  assert.equal(quest(q, 0).count, 0)
  assert.equal(quest(p, 1).count, 0)
  assert(claim(p, 0))
  assert(!claim(p, 0))
  assert.equal(p.coins, 15)
  assert.equal(p.history.length, 0)
})
test('island names stay unique across maps and sessions', () => {
  const names = new Set()
  for (const w of worlds) {
    assert.equal(w.islands.length, chapters.length)
    for (const [c, name] of w.islands.entries()) {
      assert(name && !names.has(name))
      names.add(name)
      assert(trip(baseFor(w.id, c)).name.includes(name))
    }
  }
})
test('ten themed wearables per world retain stable IDs and usable art', () => {
  const names = new Set(),
    art = new Set()
  for (const w of worlds) {
    const items = worldGear(w.id)
    assert.equal(items.length, 10)
    for (const m of items) {
      assert.equal(m, masks[m.id])
      assert(m.anchor > 0 && m.anchor < 1.2 && m.span > 0 && m.span < 0.5)
      assert(!names.has(m.name))
      names.add(m.name)
      const src = wearSrc(m)
      assert(!art.has(src))
      art.add(src)
      assert(
        m.file
          ? existsSync('public/' + src)
          : src.startsWith('data:image/svg+xml'),
      )
    }
    const p = fresh()
    for (let i = 0; i < items.length; i++) {
      const { gift } = treasure(p, w, i === 0, false, () => 0)
      assert.equal(gift.world, w.id)
      p.mask = gift.id
      assert.equal(gear(p, 'mask'), gift)
    }
    assert(items.every((m) => owns(p, m)))
  }
})
