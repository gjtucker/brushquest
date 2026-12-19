import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import {
  worlds,
  worldFor,
  worldGear,
  completed,
  baseFor,
  trip,
  upgrade,
  progressOf,
  brushes,
  masks,
  accessible,
  journeyLength,
} from './journey.js'
import {
  adventure,
  awardQuest,
  creature,
  growth,
  guardianName,
  questProgress,
  bossStage,
} from './legends.js'
import { daylight } from './skies.js'
import { pack, unpack, starsOf } from './passport.js'
import { daysFor, streak } from './habits.js'
import { fitPose, brushSide } from './plain.js'
function player() {
  const p = { history: [] }
  upgrade(p)
  return p
}
test('each map has one reachable guardian at its final chest and two distinct evolved forms', () => {
  const names = new Set()
  for (const w of worlds) {
    const p = player(),
      done = new Set()
    const boss = bossStage(w)
    names.add(guardianName(w.id))
    for (const rank of [1, 2, 3])
      assert(existsSync('public/' + creature(w.id, rank)))
    assert(existsSync('public/voice/story' + w.id + '.mp3'))
    assert.equal(growth(w, done), 0)
    for (const c of w.islands.keys())
      for (const stop of w.pins) {
        const n = baseFor(w.id, c) + stop
        assert(accessible(done, n, w))
        const task = adventure(trip(n, p), p)
        assert.equal(!!task.boss, n === boss)
        done.add(n)
        assert.equal(growth(w, done), n === boss ? 3 : done.size >= 3 ? 2 : 1)
      }
    const classic = { questVersion: 1, history: [{ stage: baseFor(w.id, 0) }] }
    upgrade(classic)
    assert.equal(
      adventure(trip(bossStage(worldFor(w.id, classic)), classic), classic)
        .boss,
      true,
    )
  }
  assert.equal(names.size, worlds.length)
})
test('a different optional objective on replay, including two specially marked zones', () => {
  const p = player(),
    m = trip(0, p),
    kinds = new Set()
  for (let j = 0; j < 3; j++) {
    const task = adventure(m, p)
    assert.deepEqual(adventure(m, p), task)
    assert.equal(questProgress(task, [0, 0, 0, 0, 0, 0]), 0)
    assert(questProgress(task, [10, 10, 10, 10, 10, 10]) >= task.goal)
    if (task.kind === 2) {
      const a = [0, 0, 0, 0, 0, 0]
      a[task.special[1]] = 10
      assert.equal(questProgress(task, a), 1)
    }
    kinds.add(task.kind)
    p.history.push({ stage: m.stage })
  }
  assert.equal(kinds.size, 3)
})
test('rescue prizes pay once, equipped guardians help in other worlds and replays grant no quest bonuses', () => {
  const p = player(),
    w = worlds[4],
    stage = bossStage(w),
    m = trip(stage, p)
  const counts = Array(6).fill(10)
  const run = (m) => awardQuest(p, m, completed(p), counts, () => 0.5)
  const win = run(m)
  assert(worldGear(w.id).includes(win.gift))
  assert.equal(win.coins, p.coins)
  p.history.push({ stage })
  const replay = run(m)
  assert.equal(win.coins - replay.coins, 10)
  assert.equal(replay.gift, null)
  p.costume = 10
  const next = run(trip(0, p))
  assert.equal(next.friend, 2)
  assert.equal(next.bonus, 3)
  assert.equal(next.surprise, 1)
  p.history.push({ stage: 0 })
  const repeat = run(trip(0, p))
  assert.equal(repeat.friend + repeat.bonus + repeat.surprise, 0)
  assert.equal(p.coins, win.coins + replay.coins + next.coins + repeat.coins)
})
test('a compact link restores all stops, equipped gear, badges and progress without transferring a log', () => {
  for (const original of [false, true]) {
    const p = player()
    if (original) p.originalMaps = worlds.map((w) => w.id)
    const owned = [...brushes.slice(0, 20), ...masks].map(
      (it) => it.type + it.id,
    )
    Object.assign(p, {
      owned,
      coins: 100001,
      costume: 23,
      mask: 180,
      brush: 19,
      routes: {},
      hunts: {},
      badges: [0, 3, 14, 16],
      name: 'Private',
      plainBrush: { poses: [1, 2, 3] },
      offline: { '2025-04-01': 1 },
    })
    for (const { id } of worlds) {
      const w = worldFor(id, p)
      p.hunts[id] = 15
      p.routes[id] = w.islands.length - 1
      for (const c of w.islands.keys())
        for (const stop of w.pins)
          p.history.push({
            stage: baseFor(id, c) + stop,
            stars: 6,
            date: Date.now(),
            motion: [123],
          })
    }
    p.mapBase = baseFor(17, 10)
    p.lastStop = p.mapBase + 5
    p.history.push({ stage: null, stars: 5 })
    const token = pack(p),
      copy = unpack(token)
    assert(token.length < 300)
    assert.equal(
      pack({
        ...p,
        name: 'Other',
        plainBrush: null,
        offline: null,
        history: p.history.map(({ stage, stars }) => ({ stage, stars })),
      }),
      token,
    )
    assert.equal(pack(copy), token)
    for (const key of [
      'originalMaps',
      'owned',
      'coins',
      'costume',
      'mask',
      'brush',
      'badges',
      'mapBase',
      'lastStop',
      'routes',
      'hunts',
    ])
      assert.deepEqual(copy[key], p[key])
    assert.equal(progressOf(copy), journeyLength(p))
    assert.equal(starsOf(copy), starsOf(p))
    assert.equal(streak(copy), 0)
    assert.equal(daysFor(copy).size, 0)
    assert.deepEqual(copy.history, [])
    for (const key of ['name', 'plainBrush', 'offline']) assert(!(key in copy))
    assert.throws(() => unpack(token.slice(0, -3)))
    assert.throws(() => unpack(token.slice(0, 4) + 'AA' + token.slice(6)))
  }
})
test('imports can continue locally and an empty or damaged payload cannot replace an account', () => {
  const original = player(),
    copy = unpack(pack(original))
  copy.history.push({ stage: 0, stars: 5 })
  assert.equal(starsOf(unpack(pack(copy))), 5)
  assert.equal(progressOf(unpack(pack(copy))), 1)
  assert.equal(progressOf(original), 0)
  for (const code of [
    '',
    'A'.repeat(512),
    '#save=hello',
    'BB!BBBBB',
    'A'.repeat(1024),
  ])
    assert.throws(() => unpack(code))
})
test('side practice rejects unstable poses and learns a narrower tolerance for steady grips', () => {
  const poses = (a) => a.map((angle) => ({ angle }))
  assert.equal(fitPose(poses([11, 31, 11, 31, 21, 21, 11, 31])), null)
  const steady = fitPose(poses([40, 41, 40, 41, 40, 40, 40, 41, 40, 39]))
  assert.equal(steady.angle, 40)
  assert.equal(brushSide(60, [40, 110, 170], [steady.tolerance, 20, 20]), null)
  assert.equal(brushSide(60, [40, 110, 170]), 0)
})
test('the light follows local time', () => {
  assert.deepEqual([4, 7, 12, 18, 22].map(daylight), [
    'night',
    'dawn',
    'day',
    'sunset',
    'night',
  ])
})
test('a treasure stop opens with six zones, pays once, and keeps the collection bonus', () => {
  const p = player()
  const m = trip(5, p)
  const task = adventure(m, p)
  assert.equal(task.cache, true)
  const counts = Array(6).fill(7)
  const win = awardQuest(p, m, new Set(), counts, () => 0)
  assert.equal(win.bonus, 3)
  assert.equal(win.coins, 15)
  p.history.push({ stage: 5 })
  assert.equal(awardQuest(p, m, completed(p), counts, () => 0).coins, 2)
})
