import { extras, wearSrc } from './wearables.js'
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
    ],
  ],
].map(([name, item, glyph, places, islands], id) => ({
  id,
  name,
  item,
  glyph,
  places,
  islands,
  background: './world' + id + '.webp',
  mask: id < 9 ? [0, 1, 2, 3, 5, 6, 4, 7, 8][id] : id + 1,
  brush: id + 2,
  island: [0, 1, 2, 3, 4, 5, 6, 7, 8, 2, 5, 7, 6, 2, 2, 1, 6, 7][id],
  landmarks:
    id === 0
      ? []
      : id < 9
        ? [0, 1, 2].map((i) => 3 * (id - 1) + i)
        : [
            // Later worlds share landmark art. Each borrows the pieces
            // that suit it: eggs and a volcano for dinosaurs, shells for
            // pirates, crystals for the caves, and so on.
            [9, 10, 5],
            [12, 13, 16],
            [7, 8, 13],
            [20, 18, 17],
            [3, 4, 5],
            [17, 14, 16],
            [15, 1, 2],
            [15, 16, 17],
            [11, 7, 8],
          ][id - 9],
}))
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
]
export const stops = 6
export const worldSize = chapters.length * stops
export const length = worlds.length * worldSize
const forks = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
]
// Optional bridges let explorers change routes in later chapters.
export function paths(base) {
  const chapter = Math.floor((base % worldSize) / stops)
  if (chapter === 0) return forks
  if (chapter % 3 === 1) return [...forks, [1, 4]]
  if (chapter % 3 === 2) return [...forks, [2, 3]]
  return [...forks, [1, 4], [2, 3]]
}
export const baseFor = (id, chapter) => id * worldSize + chapter * stops
export function trip(stage) {
  const world = worlds[Math.floor(stage / worldSize)],
    chapter = Math.floor((stage % worldSize) / stops),
    stop = stage % stops
  const [a, b, c, d] = world.places
  const names = [a, b, c, 'Echo ' + a, 'Secret ' + c, d]
  const title =
    chapter === 0
      ? names[stop]
      : [a, b, c, 'Echo Point', 'Secret Path', d][stop] +
        ' · ' +
        ['', 'Rescue', 'Rapids', 'Nightfall', 'Parade', 'Ascent', 'Finale'][
          chapter
        ]
  const key = stage % worldSize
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
    name: world.name + ' · ' + world.islands[chapter] + ' · ' + title,
  }
}
export function upgrade(p) {
  if (p.questVersion) return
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
  p.questVersion = 1
  p.mapBase = n < 36 ? baseFor(Math.floor(n / 4), 0) : stops
}
export function completed(p) {
  return new Set(
    p.history
      .filter(
        (h) => Number.isInteger(h.stage) && h.stage >= 0 && h.stage < length,
      )
      .map((h) => h.stage),
  )
}
export const progressOf = (p) => completed(p).size
// The first split leads out to two different islands. Opening the first
// chest also opens both routes. All old chapter entrances remain reachable.
export const crossings = [
  [0, 1, 1],
  [0, 2, 2],
  [1, 5, 3],
  [1, 5, 4],
  [2, 5, 4],
  [2, 5, 5],
  [3, 5, 6],
  [4, 5, 6],
  [5, 5, 6],
]
export function requiredStops(stage) {
  const stop = stage % stops
  if (stop)
    return paths(stage - stop)
      .filter(([, to]) => to === stop)
      .map(([from]) => stage - stop + from)
  const base = stage - (stage % worldSize)
  const chapter = (stage - base) / stops
  const links = crossings
    .filter(([, , to]) => to === chapter)
    .map(([from, at]) => base + from * stops + at)
  if (chapter === 1 || chapter === 2) links.push(base + 5)
  return links
}
export function accessible(done, stage) {
  if (!Number.isInteger(stage) || stage < 0 || stage >= length) return false
  return (
    done.has(stage) ||
    stage % worldSize === 0 ||
    requiredStops(stage).some((n) => done.has(n))
  )
}
export const destinations = (chapter) =>
  crossings.filter(([from]) => from === chapter).map(([, , to]) => to)
export function nextRegions(done, id, chapter) {
  const exits = destinations(chapter)
  const all = chapters.map((_, i) => i)
  const available = all.filter(
    (i) =>
      accessible(done, baseFor(id, i)) &&
      nextStage(done, baseFor(id, i)) != null,
  )
  const onward = exits.filter((i) => available.includes(i))
  return onward.length ? onward : available.filter((i) => i !== chapter)
}
export function nextStage(done, base, from) {
  const local = from - base
  const options = paths(base)
    .filter(([i]) => i === local)
    .map(([, j]) => base + j)
  return [
    ...options,
    ...Array.from({ length: stops }, (_, i) => base + i),
  ].find((n) => !done.has(n) && accessible(done, n))
}
export const owns = (p, it) =>
  !!it && (!it.price || p.owned?.includes(it.type + it.id))
export function gear(p, type) {
  const item = (type === 'brush' ? brushes : masks)[p[type]]
  return owns(p, item) ? item : type === 'brush' ? brushes[0] : null
}
export function buy(p, it) {
  if (!it || owns(p, it) || !(p.coins >= it.price)) return false
  p.coins -= it.price
  p.owned.push(it.type + it.id)
  return true
}
// Three chests wait at the end of a round. Every chest is drawn the same
// way, so whichever one the player taps is as lucky as any other: the first
// entry is the prize, saved at once, and the rest show what the others held.
// Coins come in a small, middling and large pile, one of each.
export function treasure(p, world, first, finale, rand = Math.random) {
  const themed = masks[world.mask]
  const shown = []
  const pile = (tier) => [2, 5, 9][tier] + Math.floor(rand() * [3, 3, 4][tier])
  const gear = () => {
    if (rand() >= 0.09) return null
    const free = (m) => !owns(p, m) && !shown.includes(m)
    if (free(themed)) return themed
    const local = worldGear(world.id).filter(free)
    const available = local.length ? local : masks.filter(free)
    return available[Math.floor(rand() * available.length)] ?? null
  }
  const tier = Math.floor(rand() * 3)
  const won = { coins: pile(tier) + (finale ? 10 : 0), gift: null }
  won.gift =
    first && p.owned.length === 0 && !owns(p, themed) ? themed : gear()
  if (won.gift) {
    shown.push(won.gift)
    p.owned.push('mask' + won.gift.id)
  }
  p.coins += won.coins
  const rest = [0, 1, 2]
    .filter((t) => t !== tier)
    .map((t) => {
      const other = { coins: pile(t), gift: gear() }
      if (other.gift) shown.push(other.gift)
      return other
    })
  return [won, ...rest]
}
export function gearArt(item) {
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
 <path stroke="white" stroke-width="3" opacity=".44" stroke-linecap="round" d="M20 -12H105M130 -5h52"/>
 </g></svg>`
}
