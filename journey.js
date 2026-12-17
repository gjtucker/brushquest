import { extras, wearSrc } from './wearables.js'
// Widths of successive rows, from the landing island to the far shore.
// The same rows drive both the geography and the bridge unlock rules.
const routes = [
  [1, 2],
  [1, 2],
  [1, 2, 1],
  [1, 2, 1],
  [1, 2, 2],
  [1, 2, 2],
  [1, 2, 3],
  [1, 2, 2, 1],
  [1, 2, 3, 1],
  [1, 2, 3, 1],
  [1, 2, 3, 2],
  [1, 2, 2, 2, 1],
  [1, 2, 3, 2, 1],
  [1, 2, 3, 3],
  [1, 2, 3, 3, 1],
  [1, 2, 3, 2, 2],
  [1, 2, 3, 2, 2, 1],
  [1, 2, 3, 3, 2],
]
const fullRoute = [0, 1, 2, 3, 4, 5]
function chart(world, rows, pins) {
  const crossings = []
  let count = 0
  for (const [row, width] of rows.entries()) {
    const prev = rows[row - 1] ?? 0
    for (let a = 0; a < prev; a++) {
      for (let b = 0; b < width; b++) {
        // Connect adjacent lanes, with forks and joins at changes of width.
        if (
          prev > 1 &&
          width > 1 &&
          Math.abs(a - (prev - 1) / 2 - b + (width - 1) / 2) > 0.5
        )
          continue
        crossings.push([count - prev + a, row === 1 ? b + 1 : 5, count + b])
      }
    }
    count += width
  }
  const islands = world.names.slice(0, count)
  return { ...world, islands, pins, rows, crossings, size: count * pins.length }
}
// Each stop on an island is one full session. Earlier sessions get credit on first load.
export const worlds = [
  [
    'Sky Islands',
    'feathers',
    '🪶',
    ['Windmill Hill', 'Cloud Crossing', 'Breezy Peaks', 'Castle in the Sky'],
    [
      'Cloudhaven',
      'Kite Cove',
      'Gusty Gap',
      'Dusk Drifts',
      'Rainbow Rise',
      'Eagle Peak',
      'Sky Palace',
    ],
  ],
  [
    'Candy Clouds',
    'candies',
    '🍬',
    ['Sugar Swirl', 'Jellybean Lane', 'Taffy Bridge', 'Candy Palace'],
    [
      'Sugar Puff',
      'Gummy Glen',
      'Soda Falls',
      'Cocoa Moon',
      'Taffy Fair',
      'Fudge Peak',
      'Bonbon Keep',
    ],
  ],
  [
    'Glowwood',
    'fireflies',
    '✨',
    ['Lantern Grove', 'Mossy Hollow', 'Firefly Falls', 'The Great Oak'],
    [
      'Glow Hollow',
      'Foxwood',
      'Dewdrop Run',
      'Owl Haven',
      'Sprite Fair',
      'Pine Perch',
      'Acorn Hall',
    ],
  ],
  [
    'Frost Peaks',
    'snowflakes',
    '❄️',
    ['Penguin Pass', 'Crystal Caves', 'Aurora Run', 'Frozen Keep'],
    [
      'Snowdrop',
      'Cub Cove',
      'Ice Floes',
      'Aurora Bay',
      'Flurry Fair',
      'Yeti Peak',
      'Frost Crown',
    ],
  ],
  [
    'Dragon Ridge',
    'embers',
    '🔥',
    ['Lava Lake', 'Ember Trail', 'Dragon Flight', 'Volcano Vault'],
    [
      'Hatchling Bay',
      'Scale Glen',
      'Lava Bend',
      'Ashwing',
      'Ember Fest',
      'Fang Peak',
      'Drake Keep',
    ],
  ],
  [
    'Coral Kingdom',
    'shells',
    '🐚',
    ['Pearl Shoal', 'Turtle Tunnel', 'Seahorse Bay', 'Atlantis Gate'],
    [
      'Bubble Reef',
      'Otter Cay',
      'Ray Rapids',
      'Glow Lagoon',
      'Pearl Parade',
      'Fin Crest',
      'Tide Palace',
    ],
  ],
  [
    'Golden Dunes',
    'suns',
    '☀️',
    ['Sunrise Camp', 'Mirage Pool', 'Oasis Trail', 'Golden Palace'],
    [
      'Sunrise Key',
      'Fennec Den',
      'Palm Springs',
      'Moon Mirage',
      'Silk Bazaar',
      'Sand Spire',
      'Sphinx Gate',
    ],
  ],
  [
    'Starfall',
    'comets',
    '☄️',
    ['Moon Jump', 'Asteroid Belt', 'Comet Chase', 'Starlight Station'],
    [
      'Starport',
      'Rover Rock',
      'Orbit Run',
      'Eclipse',
      'Nova Fest',
      'Lunar Crest',
      'Galaxy HQ',
    ],
  ],
  [
    'Bloom Valley',
    'blossoms',
    '🌸',
    ['Petal Pond', 'Bamboo Bridge', 'Lantern Festival', 'Blossom Temple'],
    [
      'Daisy Dell',
      'Panda Park',
      'Koi Springs',
      'Moon Garden',
      'Petal Fair',
      'Lotus Hill',
      'Rose Palace',
    ],
  ],
  [
    'Dino Valley',
    'eggs',
    '🦕',
    ['Fern Falls', 'Raptor Run', 'Dino Gorge', 'Fossil Fort'],
    [
      'Egg Island',
      'Raptor Nest',
      'Fern Rapids',
      'Roar Rock',
      'Dino Dance',
      'Claw Ridge',
      'Rex Castle',
    ],
  ],
  [
    'Pirate Bay',
    'doubloons',
    '🏴‍☠️',
    ['Parrot Pier', 'Shipwreck Cove', 'Skull Rock', 'Treasure Port'],
    [
      'Gull Port',
      'Parrot Key',
      'Sailor Strait',
      'Ghost Ship',
      'Pirate Fair',
      'Crow’s Nest',
      'Gold Haven',
      'Rumrunner Reef',
    ],
  ],
  [
    'Crystal Caves',
    'crystals',
    '💎',
    ['Quartz Gate', 'Ruby Tunnel', 'Mirror Lake', 'Gem Vault'],
    [
      'Gem Grotto',
      'Opal Hollow',
      'Jade Falls',
      'Onyx Night',
      'Ruby Revel',
      'Quartz Peak',
      'Gem Palace',
      'Prism Lake',
    ],
  ],
  [
    'Clockwork City',
    'gears',
    '⚙️',
    ['Copper Street', 'Airship Dock', 'Bell Tower', 'Clock Palace'],
    [
      'Gear Wharf',
      'Cog Alley',
      'Steam Locks',
      'Midnight HQ',
      'Bell Plaza',
      'Piston Peak',
      'Brass Keep',
      'Spring Works',
      'Chime Court',
    ],
  ],
  [
    'Moonlit Marsh',
    'lilies',
    '🪷',
    ['Lily Landing', 'Frog Hollow', 'Misty Fen', 'Moon Temple'],
    [
      'Reed Rest',
      'Toad Town',
      'Lily Locks',
      'Wisp Woods',
      'Moth Ball',
      'Misty Rise',
      'Luna Hall',
      'Glowfen',
      'Mothlight',
    ],
  ],
  [
    'Sun Temple',
    'sunstones',
    '☀️',
    ['Jaguar Pass', 'Jungle Steps', 'Sun Falls', 'Golden Shrine'],
    [
      'Dawn Gate',
      'Jaguar Isle',
      'Jade Rapids',
      'Ocelot Den',
      'Sun Parade',
      'Condor Peak',
      'Solar Throne',
      'Sun Vault',
      'Macaw Falls',
      'Solstice',
    ],
  ],
  [
    'Cloud Circus',
    'juggling balls',
    '🎪',
    ['Balloon Park', 'Trapeze Tower', 'Juggler Lane', 'Big Top'],
    [
      'Ticket Town',
      'Seal Cove',
      'Hoop Run',
      'Star Stage',
      'Clown Fair',
      'High Wire',
      'Circus Crown',
      'Drum Roll',
      'Ribbon Loop',
      'Sky Parade',
    ],
  ],
  [
    'Wild West',
    'badges',
    '🌵',
    ['Cactus Ranch', 'Canyon Run', 'Dusty Gulch', 'Star Saloon'],
    [
      'Pony Post',
      'Coyote Bend',
      'Dusty Creek',
      'Owl Canyon',
      'Rodeo Ring',
      'Mesa Ridge',
      'Gold Fort',
      'Sage Trail',
      'Copper Mine',
      'Rowdy Ridge',
      'Last Chance',
    ],
  ],
  [
    'Storm Citadel',
    'bolts',
    '⚡',
    ['Spark Bridge', 'Thunder Pass', 'Storm Spire', 'Lightning Keep'],
    [
      'Spark Port',
      'Bolt Hollow',
      'Rain Rush',
      'Dark Cloud',
      'Flash Fair',
      'Gale Peak',
      'Storm Throne',
      'Static Isle',
      'Squall Bay',
      'Volt Tower',
      'Tempest Eye',
    ],
  ],
].map(([name, item, glyph, places, islands], id) =>
  chart(
    {
      id,
      name,
      item,
      glyph,
      places,
      names: islands,
      background: './world' + id + '.webp',
      mask: id < 9 ? [0, 1, 2, 3, 5, 6, 4, 7, 8][id] : id + 1,
      brush: id + 2,
      thumbnail: './art/atlas' + id + '.webp',
      ground: './art/land' + id + '.webp',
      // Sky Islands uses sky sprites. The original eight sets start at place0.
      landmarks:
        id === 0 ? [] : [0, 1, 2].map((i) => 3 * (id < 9 ? id - 1 : id) + i),
    },
    routes[id],
    id < 2 ? [0, 1, 2, 5] : id < 4 ? [0, 1, 2, 3, 5] : fullRoute,
  ),
)
export const brushes = [
  ['Classic', '#ef352f', '#ffb52e', '#24202c'],
  ['Seafoam', '#0abbaa', '#fff9b5', '#00a0cc'],
  ['Sky racer', '#197cff', '#ffcf40', '#4defff'],
  ['Sugar twist', '#ff4592', '#fff2f9', '#ac51ff'],
  ['Firefly', '#007953', '#dbff66', '#6debb5'],
  ['Ice wand', '#52c8ff', '#e9fbff', '#375bd6'],
  ['Lava fang', '#561742', '#ff6728', '#ffd449'],
  ['Pearl diver', '#6847d9', '#67ffe0', '#ff70b9'],
  ['Sunbeam', '#f09616', '#fff386', '#ff5137'],
  ['Nova', '#3525a8', '#fd55eb', '#00faff'],
  ['Blossom', '#f65876', '#ffc4dc', '#fff1ac'],
  ['Raptor', '#12894e', '#ffee82', '#50f479'],
  ['Corsair', '#ac112d', '#ffcc32', '#1c2744'],
  ['Amethyst', '#832aca', '#79dfff', '#faaaff'],
  ['Brass bell', '#993e09', '#ffe381', '#04b1b9'],
  ['Lilypad', '#0b786b', '#bbfb57', '#ef85da'],
  ['Sun king', '#ff9a22', '#614229', '#fff077'],
  ['Juggler', '#ee2848', '#fef1c9', '#4962ee'],
  ['Sheriff', '#753018', '#f7cb44', '#f99553'],
  ['Lightning', '#393da9', '#58f8ff', '#f8ff65'],
].map(([name, base, grip, tuft], id) => ({
  id,
  name,
  base,
  grip,
  tuft,
  type: 'brush',
  world: id - 2,
  price: id < 2 ? 0 : 45 + (id - 2) * 10,
}))
export const dragonBrush = {
  id: 20, type: 'brush', world: 4, name: 'Dragonfire Brush',
  base: '#502877', grip: '#ffb83f', tuft: '#ff7447', dragon: true, price: 10,
}
export const crystalTeeth = {
  id: 0, type: 'teeth', world: 4, name: 'Crystal Teeth', price: 15,
  art: './crystal-teeth.svg',
}
brushes.push(dragonBrush)
const eyeDistance = [
  0.413, 0.366, 0.41, 0.42, 0.385, 0.384, 0.375, 0.407, 0.393, 0.406, 0.43,
  0.43, 0.44, 0.43, 0.43, 0.43, 0.42, 0.404, 0.412,
]
const eyes = [
  61, 62, 58, 59, 56, 60, 61, 56, 56, 62, 64, 67, 68, 60, 60, 61, 63, 63, 65,
]
export const masks = [
  'Sky wings',
  'Flutter',
  'Red fox',
  'Frost',
  'Oasis leaf',
  'Dragon',
  'Tide wings',
  'Nebula',
  'Blossom',
  'Starlight',
  'Triceratops',
  'Captain',
  'Prism',
  'Clockmaker',
  'Lotus',
  'Solar crown',
  'Harlequin',
  'Ranger',
  'Thunderbird',
]
  .map((name, id) => {
    const world = worlds.findIndex((w) => w.mask === id)
    return {
      id,
      name,
      world,
      type: 'mask',
      kind: 'Mask',
      file: './mask' + id + '.webp',
      span: eyeDistance[id],
      anchor: eyes[id] / 100,
      price: id === 9 ? 0 : 25 + world * 5,
    }
  })
  .concat(extras)
export const worldGear = (id) => masks.filter((item) => item.world === id)
export const chapters = [
  ['Light the way', 'lanterns', 'Light a lantern for each zone.'],
  ['Animal rescue', 'tracks', 'Follow the tracks to find a lost friend.'],
  ['Bridge builders', 'planks', 'Gather supplies to mend the bridge.'],
  ['Night watch', 'fireflies', 'Wake the fireflies along the trail.'],
  ['Festival time', 'ribbons', 'Collect ribbons for the parade.'],
  ['Summit climb', 'flags', 'Raise a flag at every checkpoint.'],
  ['Royal delivery', 'jewels', 'Carry the jewels to the royal vault.'],
  ['Hidden harbor', 'shells', 'Chart a course through the hidden harbor.'],
  ['Star relay', 'sparks', 'Pass a spark from beacon to beacon.'],
  ['Cloud race', 'kites', 'Fly a kite at each turn.'],
  ['Crown quest', 'crowns', 'Gather the crowns at the end of the trail.'],
]
// A save slot is always six numbers wide, including on a short trail.
// Original island IDs stay fixed. New islands use a separate block per world.
export const stops = 6
export const baseFor = (id, chapter) =>
  stops * (chapter < 7 ? id * 7 + chapter : 1000 + id * 100 + chapter)
const locations = new Map()
for (const w of worlds) {
  w.names.forEach((_, chapter) => {
    locations.set(baseFor(w.id, chapter), { id: w.id, chapter })
  })
}
export function locationOf(stage) {
  if (Number.isInteger(stage) && stage >= 0)
    return locations.get(stage - (stage % stops))
}
const original = worlds.map((w) => {
  if (w.id > 17) return w // Later releases have no seven-island saves.
  // Keep old bridges for players already exploring a seven-island map.
  const extra = [[], [1], [2], [2, 1], [3, 1]][
    Math.max(0, w.islands.length - 7)
  ]
  return chart(w, [1, 2, 3, 1, ...extra], fullRoute)
})
export const worldFor = (id, player) =>
  player?.originalMaps?.includes(id) ? original[id] : worlds[id]
export const journeyLength = (player) =>
  worlds.reduce((total, w) => total + worldFor(w.id, player).size, 0)
export const length = journeyLength()

const forks = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
]
export function paths(base, w = worlds[locationOf(base).id]) {
  if (w.pins.length === 4)
    return [
      [0, 1],
      [0, 2],
      [1, 5],
      [2, 5],
    ]
  if (w.pins.length === 5)
    return [
      [0, 1],
      [0, 2],
      [1, 3],
      [3, 5],
      [2, 5],
    ]
  const { chapter } = locationOf(base)
  if (chapter === 0) return forks
  if (chapter % 3 === 1) return [...forks, [1, 4]]
  if (chapter % 3 === 2) return [...forks, [2, 3]]
  return [...forks, [1, 4], [2, 3]]
}
export function trip(stage, player) {
  const { id, chapter } = locationOf(stage)
  const world = worldFor(id, player),
    stop = stage % stops
  const [a, b, c, d] = world.places
  const names = [a, b, c, 'Echo ' + a, 'Secret ' + c, d]
  const title =
    chapter === 0
      ? names[stop]
      : [a, b, c, 'Echo Point', 'Secret Path', d][stop] +
        ' · ' +
        [
          '',
          'Rescue',
          'Rapids',
          'Nightfall',
          'Parade',
          'Ascent',
          'Royal',
          'Harbor',
          'Relay',
          'Race',
          'Crown',
        ][chapter]
  const key = chapter * stops + stop
  // Six prompts follow an adjacent circuit. Rotate the starting tooth and
  // alternate direction.
  const order = Array.from(
    { length: 6 },
    (_, i) => (stage + (key % 2 ? -i : i) + 6) % 6,
  )
  return {
    stage,
    world,
    chapter,
    stop,
    title,
    order,
    finale: stop === 5,
    name: world.name + ' · ' + world.names[chapter] + ' · ' + title,
  }
}
export function upgrade(p) {
  if (p.questVersion >= 2) return
  if (!p.questVersion) upgradeFirstRoutes(p)
  // Never remove an island or a replay from an adventure in progress.
  p.originalMaps = [
    ...new Set(
      p.history.map((h) => locationOf(h.stage)?.id).filter((id) => id != null),
    ),
  ]
  p.questVersion = 2
}
function upgradeFirstRoutes(p) {
  let n = 0
  for (const h of p.history) {
    if (h.stage === undefined) h.stage = n < 36 ? n : null
    if (h.stage === n && n < 36) n++
    if (h.stage != null)
      h.stage = baseFor(Math.floor(h.stage / 4), 0) + [0, 1, 3, 5][h.stage % 4]
  }
  p.owned = []
  for (let i = 0; i < 9; i++) {
    if (n > i * 4) p.owned.push('mask' + i)
    if (n >= i * 4 + 4) p.owned.push('brush' + (i + 2))
  }
  p.coins = p.history.length * 6
  p.mapBase = n < 36 ? baseFor(Math.floor(n / 4), 0) : stops
}
export function completed(p) {
  return new Set(
    [...(p.carriedStops || []), ...p.history.map((h) => h.stage)].filter(
      (n) => {
        const loc = locationOf(n)
        if (!loc) return false
        const w = worldFor(loc.id, p)
        return loc.chapter < w.islands.length && w.pins.includes(n % stops)
      },
    ),
  )
}
export function worldProgress(done, w) {
  return w.islands.reduce(
    (sum, _, c) =>
      sum + w.pins.filter((i) => done.has(baseFor(w.id, c) + i)).length,
    0,
  )
}
// A completed world offers a shortcut to the next playable trail.
export function nextWorld(done, current, player) {
  for (let step = 1; step < worlds.length; step++) {
    const w = worldFor((current + step) % worlds.length, player)
    const chapter = w.islands.findIndex(
      (_, c) => nextStage(done, baseFor(w.id, c), null, w) != null,
    )
    if (chapter >= 0) return { world: w, chapter }
  }
}
export const progressOf = (p) => completed(p).size
export function requiredStops(stage, w = worlds[locationOf(stage).id]) {
  const stop = stage % stops
  if (stop)
    return paths(stage - stop, w)
      .filter(([, to]) => to === stop)
      .map(([from]) => stage - stop + from)
  const { chapter } = locationOf(stage)
  const links = w.crossings
    .filter(([, , to]) => to === chapter)
    .map(([from, at]) => baseFor(w.id, from) + at)
  if (chapter === 1 || chapter === 2) links.push(baseFor(w.id, 0) + 5)
  return links
}
export function accessible(done, stage, w) {
  const loc = locationOf(stage)
  if (!loc) return false
  w ??= worlds[loc.id]
  if (
    w.id !== loc.id ||
    loc.chapter >= w.islands.length ||
    !w.pins.includes(stage % stops)
  )
    return false
  return (
    done.has(stage) ||
    stage === baseFor(w.id, 0) ||
    requiredStops(stage, w).some((n) => done.has(n))
  )
}
export function nextRegions(done, w, chapter) {
  const exits = w.crossings
    .filter(([from]) => from === chapter)
    .map(([, , to]) => to)
  const available = w.islands
    .map((_, i) => i)
    .filter((i) => {
      const base = baseFor(w.id, i)
      return accessible(done, base, w) && nextStage(done, base, null, w) != null
    })
  const onward = exits.filter((i) => available.includes(i))
  return onward.length ? onward : available.filter((i) => i !== chapter)
}
export function nextStage(done, base, from, w = worlds[locationOf(base).id]) {
  const options = paths(base, w)
    .filter(([i]) => base + i === from)
    .map(([, j]) => j)
  return [...options, ...w.pins]
    .map((i) => base + i)
    .find((n) => !done.has(n) && accessible(done, n, w))
}
export const owns = (p, it) =>
  !!it && (!it.price || p.owned?.includes(it.type + it.id))
export function gear(p, type) {
  const item = (type === 'brush' ? brushes : type === 'teeth' ? [crystalTeeth] : masks)[p[type]]
  return owns(p, item) ? item : type === 'brush' ? brushes[0] : null
}
export function buy(p, it) {
  if (!it || owns(p, it) || !(p.coins >= it.price)) return false
  p.coins -= it.price
  p.owned.push(it.type + it.id)
  return true
}
// Three chests wait at the end of a round and all are equally lucky: the
// prize is drawn and saved here, and whichever chest the player taps holds
// it. The pile of coins is small, middling or large.
export function treasure(
  p,
  world,
  first,
  finale,
  rand = Math.random,
  rescue = false,
) {
  const themed = masks[world.mask]
  const tier = Math.floor(rand() * 3)
  const coins =
    [2, 5, 9][tier] + Math.floor(rand() * [3, 3, 4][tier]) + (finale ? 10 : 0)
  let gift = null
  if (rescue) {
    gift =
      worldGear(world.id)
        .reverse()
        .find((it) => !owns(p, it)) ?? null
  } else if (first && p.owned.length === 0 && !owns(p, themed)) gift = themed
  else if (rand() < 0.09) {
    const local = worldGear(world.id).filter((m) => !owns(p, m))
    const available = local.length ? local : masks.filter((m) => !owns(p, m))
    gift = !owns(p, themed)
      ? themed
      : (available[Math.floor(rand() * available.length)] ?? null)
  }
  if (gift) p.owned.push('mask' + gift.id)
  p.coins += coins
  return { coins, gift }
}
export function gearArt(item) {
  if (item.type === 'teeth')
    return `<img class="mask-art" src="${item.art}" alt="${item.name}">`
  if (item.type === 'mask')
    return `<img class="mask-art" data-kind="${item.kind}" src="${wearSrc(item)}" alt="${item.name}">`
  const { name, base, tuft, grip } = item
  return `<svg class="brush-art" viewBox="0 0 220 145" role="img" aria-label="${name}"><g transform="translate(28 117) rotate(-28)">
 <defs><linearGradient id="light"><stop stop-color="white" stop-opacity=".32"/><stop offset=".48" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#170844" stop-opacity=".28"/></linearGradient></defs>
 <rect x="104" y="-9" width="85" height="12" rx="6" fill="#24222b"/>
 <rect width="128" height="33" rx="16" y="-16" fill="${base}"/><rect width="20" height="16" rx="8" x="95" y="-8" fill="${grip}"/>
 <rect x="152" y="-10" rx="8" width="39" height="20" fill="#25212b"/>
 ${Array.from({ length: 7 }, (_, i) => `<rect x="${154 + i * 5}" y="-32" rx="2.3" width="5" height="23" fill="${i % 3 === 1 ? '#fff' : tuft}"/>`).join('')}
 <circle r="21" fill="${base}"/><circle r="21" fill="url(#light)"/>
 ${['#f5e94c', '#8460ff', '#24ce5b', '#4de0ff'].map((c, i) => `<circle cx="${-10 - Math.sin((i * Math.PI) / 3) * 7}" cy="${-17 + i * 11}" r="4.5" fill="${c}"/>`).join('')}
 ${item.dragon ? '<path d="M37-14 52-40 69-19 87-34 101-13 90 10 52 11Z" fill="#a65bec" stroke="#ffce6a" stroke-width="4" stroke-linejoin="round"/><path d="M60 3 81-8 93-2 80 8Z" fill="#ffe16d"/><ellipse cx="83" cy="-9" rx="5" ry="4" fill="#fff4a9"/><path d="M84-12v6" stroke="#3f175e" stroke-width="2"/><path d="M5 2 30-12 23 0 34 3 19 15Z" fill="#ff884b"/>' : ''}
 <path stroke="white" stroke-width="3" opacity=".44" stroke-linecap="round" d="M20 -12H105M130 -5h52"/>
 </g></svg>`
}
