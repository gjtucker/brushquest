import {
  baseFor,
  worldFor,
  worldGear,
  worldProgress,
  owns,
  treasure,
} from './journey.js'
import { perZone } from './games.js'
import { chestArt, companions, tones, burst, center, bounce } from './magic.js'

// The final island's chest is always the guardian, even if the player
// returns for an optional path after the rescue. Replays keep the encounter.
export const bossStage = (w) => baseFor(w.id, w.islands.length - 1) + 5
export const forms = ['Egg', 'Hatchling', 'Winged', 'Guardian']
export function growth(w, done) {
  if (done.has(bossStage(w))) return 3
  if (!done.has(baseFor(w.id, 0))) return 0
  return worldProgress(done, w) >= 3 ? 2 : 1
}
export const creature = (id, form) =>
  './art/' + ['baby', 'baby', 'wing', 'guardian'][form] + id + '.webp'
export function companionText(w, done) {
  const level = growth(w, done)
  const where = w.islands.at(-1)
  const left = 3 - worldProgress(done, w)
  return [
    'Hatch ' + companions[w.id] + ' at the first stop in ' + w.name + '.',
    'Clear ' +
      left +
      ' more ' +
      (left === 1 ? 'stop' : 'stops') +
      ' in ' +
      w.name +
      ' to grow wings.',
    'Earn 1 extra coin on new quests here. Break the spell at the chest on ' +
      where +
      ' to become a guardian.',
    'Rescued at ' +
      where +
      '! Equip this guardian for 2 extra coins on every new quest, in any world.',
  ][level]
}

const legends = [
  'Sky King',
  'Candy Queen',
  'Keeper of the Oak',
  'Ice Queen',
  'Fire King',
  'Queen of the Reef',
  'Prince of the Dunes',
  'Star Queen',
  'Blossom Knight',
  'Jade Giant',
  'Captain of the Bay',
  'Gem King',
  'Timekeeper',
  'Moon Prince',
  'Sun King',
  'Ringmaster',
  'Golden Sheriff',
  'Storm Sovereign',
]
export const guardianName = (id) => companions[id] + ', ' + legends[id]

const quests = [
  ['Light the lanterns', 'lanterns', 'Light', 'lit'],
  ['Rescue the hatchlings', 'hatchlings', 'Find', 'found'],
  ['Raise the sails', 'sails', 'Raise', 'raised'],
  ['Wake the stars', 'stars', 'Wake', 'awake'],
  ['Grow a garden', 'flowers', 'Grow', 'blooming'],
  ['Repair the arch', 'stones', 'Gather', 'gathered'],
]
const symbols = ['🏮', '🥚', '⛵', '⭐', '🌸', '💎']
export function adventure(m, p) {
  if (!m) return null
  const { world: w, stage, chapter, stop } = m
  if (stage === bossStage(w))
    return {
      boss: true,
      id: w.id,
      title: guardianName(w.id),
      story:
        'Six crystals hold ' +
        companions[w.id] +
        ' under a spell. Brush one zone at a time to set your friend free!',
      goal: 6,
    }
  // A stage has a stable mission until it is played. Replays rotate both
  // the task and the encounter without changing the six dental prompts.
  const visits = p.history.filter((h) => h.stage === stage).length
  const seed = (Math.imul((stage + 1) * 37 + w.id, 2654435761) >>> 0) + visits
  if (m.finale)
    return {
      cache: true,
      id: w.id,
      title: 'Light six gems!',
      story: 'Each zone lights one gem. Finish all six to unlock the treasure.',
      kind: 0,
      goal: 40,
      surprise: 1 + ((seed >>> 8) % 4),
    }
  const kind = (w.id + chapter + stop + visits) % 3
  const goal = kind === 0 ? 34 + (seed % 13) : kind === 1 ? 3 + (seed % 3) : 2
  const symbol = (seed + chapter) % quests.length
  const [title, noun, verb, result] = quests[symbol]
  const start = (seed >>> 5) % 3
  const special = [start, 3 + ((seed >>> 11) % 3)]
  const surprise = 1 + ((seed >>> 8) % 4)
  const story =
    kind === 0
      ? 'Collect ' + goal + ' ' + w.item + ' to help ' + companions[w.id] + '.'
      : kind === 1
        ? verb +
          ' ' +
          goal +
          ' ' +
          noun +
          ' by collecting 8 ' +
          w.item +
          ' in each of ' +
          goal +
          ' zones.'
        : 'Collect 8 ' +
          w.item +
          ' in the two star zones, ' +
          (special[0] + 1) +
          ' and ' +
          (special[1] + 1) +
          '.'
  return {
    id: w.id,
    kind,
    special,
    surprise,
    goal,
    story,
    title: kind === 2 ? 'Twin stars' : kind === 0 ? 'Treasure trail' : title,
    unit: kind === 0 ? w.item : kind === 1 ? noun + ' ' + result : 'stars',
    icon: kind === 2 ? '⭐' : symbols[symbol],
  }
}
export function questProgress(task, counts) {
  if (task.kind === 0) return counts.reduce((a, b) => a + b, 0)
  if (task.kind === 1) return counts.filter((n) => n >= 8).length
  return task.special.filter((i) => counts[i] >= 8).length
}
export function awardQuest(player, m, done, counts, rand = Math.random) {
  const task = m.task ?? adventure(m, player)
  const w = m.world
  const fresh = !done.has(m.stage)
  const boss = task.boss && fresh
  const growthBonus = growth(w, done) === 2 ? 1 : 0
  const equipped =
    player.costume >= 6 &&
    growth(worldFor(player.costume - 6, player), done) === 3
  const friend = fresh ? (equipped ? 2 : growthBonus) : 0
  const bonus =
    fresh && !boss && questProgress(task, counts) >= task.goal ? 3 : 0
  const surprise = fresh && !boss && counts[task.surprise] >= 8 ? 1 : 0
  const prize = treasure(
    player,
    w,
    fresh && !m.chapter && !m.stop,
    fresh && m.finale,
    rand,
    boss,
  )
  const extra = bonus + friend + surprise
  player.coins += extra
  return { ...prize, coins: prize.coins + extra, bonus, friend, surprise }
}
export function spell(id) {
  return `<div class="incubator spell" style="--tone:${tones[id]};--orbit:${26 + (id % 5) * 5}s;--hue:${[0, 48, -92, -62, 108, 44, 145, -24, 59, -98, 154, 0, 111, -45, 129, 62, 157, -5][id]}deg;--spin:${id % 2 ? 'reverse' : 'normal'}"><div class="halo"></div><img alt="${guardianName(id)}" src="${creature(id, 3)}">
 <div class="ward">${Array.from({ length: 6 }, (_, i) => `<i style="--r:${60 * i}deg"><b></b></i>`).join('')}</div></div>`
}
export function updateQuest(s, step, fx) {
  const task = s.task
  if (!task) return
  const banner = document.querySelector('.objective')
  if (!task.boss) s.counts[step] = s.loot
  if (task.boss || task.cache) {
    // Release one crystal per zone, even when the camera misses movement.
    const gone =
      step +
      (s.loot === perZone || s.elapsed % s.zoneMs >= s.zoneMs * 0.95 ? 1 : 0)
    if (gone === s.gone) return
    s.gone = gone
    if (task.cache) {
      const el = document.querySelector('.strongbox')
      const label = gone === 6 ? 'Unlocked!' : gone + '/6 gems'
      banner.textContent = label + (s.fresh ? ' · +10' : '')
      if (gone === 6) {
        el.querySelector('img').outerHTML = chestArt(s.world, true)
        banner.classList.add('won')
      }
      el.querySelectorAll('i').forEach((gem, i) => {
        if (i >= gone || gem.classList.contains('lit')) return
        gem.classList.add('lit')
        burst(...center(gem), gone === 6 ? 28 : 10)
        bounce(el.querySelector('img'))
        fx(gone === 6 ? 'victory' : 'open', s.world, i)
      })
      return
    }
    const el = document.querySelector('.spell')
    el.style.setProperty('--released', gone / 6)
    el.classList.toggle('rescued', gone === 6)
    el.querySelectorAll('i').forEach((gem, i) => {
      if (i >= gone || gem.classList.contains('broken')) return
      burst(...center(gem.firstElementChild), 12)
      bounce(el.querySelector('img'))
      gem.classList.add('broken')
      fx('break', s.world, i)
    })
    banner.textContent =
      gone === 6
        ? companions[s.world] + ' is free!'
        : 6 - gone + (gone === 5 ? ' crystal left' : ' crystals left')
    return
  }
  const n = Math.min(questProgress(task, s.counts), task.goal)
  const found = s.fresh && step === task.surprise && s.loot >= 8
  if (found && !s.surprised) {
    s.surprised = true
    fx('bonus', s.world)
    burst(...center(banner), 12)
  }
  if (n === task.goal && !s.won) {
    s.won = true
    fx('bonus', s.world)
    bounce(banner)
  }
  banner.classList.toggle('won', !!s.won)
  const text = found
    ? 'Hidden coin!'
    : (s.won ? '✓ ' : task.icon + ' ') + n + '/' + task.goal + ' ' + task.unit
  if (banner.textContent !== text) banner.textContent = text
}
