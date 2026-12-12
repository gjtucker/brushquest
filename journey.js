// Each island is one full session. Earlier sessions get credit on first load.
export const worlds = [
  [
    'Sky Islands',
    'feathers',
    '🪶',
    ['Windmill Hill', 'Cloud Crossing', 'Breezy Peaks', 'Castle in the Sky'],
  ],
  [
    'Candy Clouds',
    'candies',
    '🍬',
    ['Sugar Swirl', 'Jellybean Lane', 'Taffy Bridge', 'Candy Palace'],
  ],
  [
    'Glowwood',
    'fireflies',
    '✨',
    ['Lantern Grove', 'Mossy Hollow', 'Firefly Falls', 'The Great Oak'],
  ],
  [
    'Frost Peaks',
    'snowflakes',
    '❄️',
    ['Penguin Pass', 'Crystal Caves', 'Aurora Run', 'Frozen Keep'],
  ],
  [
    'Dragon Ridge',
    'embers',
    '🔥',
    ['Lava Lake', 'Ember Trail', 'Dragon Flight', 'Volcano Vault'],
  ],
  [
    'Coral Kingdom',
    'shells',
    '🐚',
    ['Pearl Shoal', 'Turtle Tunnel', 'Seahorse Bay', 'Atlantis Gate'],
  ],
  [
    'Golden Dunes',
    'suns',
    '☀️',
    ['Sunrise Camp', 'Mirage Pool', 'Oasis Trail', 'Golden Palace'],
  ],
  [
    'Starfall',
    'comets',
    '☄️',
    ['Moon Jump', 'Asteroid Belt', 'Comet Chase', 'Starlight Station'],
  ],
  [
    'Bloom Valley',
    'blossoms',
    '🌸',
    ['Petal Pond', 'Bamboo Bridge', 'Lantern Festival', 'Blossom Temple'],
  ],
].map(([name, item, glyph, stops], id) => ({
  id,
  name,
  item,
  glyph,
  stops,
  background: './world' + id + '.webp',
}))

export const brushes = [
  ['Classic', 0, '#ef352f', '#ffb52e', '#24202c'],
  ['Seafoam', 0, '#0abbaa', '#fff9b5', '#00a0cc'],
  ['Sky racer', 4, '#197cff', '#ffcf40', '#4defff'],
  ['Sugar twist', 8, '#ff4592', '#fff2f9', '#ac51ff'],
  ['Firefly', 12, '#007953', '#dbff66', '#6debb5'],
  ['Ice wand', 16, '#52c8ff', '#e9fbff', '#375bd6'],
  ['Lava fang', 20, '#561742', '#ff6728', '#ffd449'],
  ['Pearl diver', 24, '#6847d9', '#67ffe0', '#ff70b9'],
  ['Sunbeam', 28, '#f09616', '#fff386', '#ff5137'],
  ['Nova', 32, '#3525a8', '#fd55eb', '#00faff'],
  ['Blossom', 36, '#f65876', '#ffc4dc', '#fff1ac'],
].map(([name, at, base, grip, tuft], id) => ({
  name,
  at,
  base,
  grip,
  tuft,
  id,
  type: 'brush',
}))
export const masks = [
  'Sky wings',
  'Flutter',
  'Red fox',
  'Frost',
  'Wild leaf',
  'Dragon',
  'Tide wings',
  'Nebula',
  'Blossom',
  'Starlight',
].map((name, id) => ({ name, at: id === 9 ? 0 : id * 4 + 1, id, type: 'mask' }))
export const length = worlds.length * 4
export function progressOf(player) {
  return Math.min(
    length,
    player.history.reduce(
      (n, h) => (h.stage === undefined || h.stage === n ? n + 1 : n),
      0,
    ),
  )
}
export function gear(player, type) {
  const item = (type === 'brush' ? brushes : masks)[player[type]]
  return item && item.at <= progressOf(player)
    ? item
    : type === 'brush'
      ? brushes[0]
      : null
}
export const prizeAt = (n) =>
  [...brushes, ...masks].find((i) => n > 0 && i.at === n)
// Follow adjacent zones around the mouth. Pair each route with each challenge once.
const routes = [0, 3, 1, 4, 2, 5, 0, 3, 1, 4, 2, 5].map((start, i) =>
  Array.from({ length: 6 }, (_, j) => (start + (i < 6 ? j : -j) + 6) % 6),
)
export function trip(stage) {
  const world = worlds[Math.floor(stage / 4)],
    stop = stage % 4
  const game = (world.id + stop) % 3
  return {
    stage,
    world,
    stop,
    title: world.stops[stop],
    order:
      routes[
        stop === 3 ? (world.id + 3) % 9 : Math.floor(world.id / 3) * 3 + stop
      ],
    game,
    finale: stop === 3,
  }
}
export function gearArt(item) {
  if (item.type === 'mask')
    return `<img class="mask-art" src="./mask${item.id}.webp" alt="${item.name}">`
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
