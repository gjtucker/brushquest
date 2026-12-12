// Keep the original mask IDs in saved profiles. Each new world appends a
// block of nine wearables to the same equipment slot.
const collections = [
  [
    'Pilot cap',
    'Cloud crown',
    'Balloon beanie',
    'Winged circlet',
    'Rainbow band',
    'Flight goggles',
    'Sky radio',
    'Breeze paint',
    'Feather halo',
  ],
  [
    'Cupcake swirl',
    'Jelly tiara',
    'Mint bow',
    'Triple scoop',
    'Choco top hat',
    'Sugar specs',
    'Candy beats',
    'Heart sprinkles',
    'Sweet dreams',
  ],
  [
    'Toadstool',
    'Autumn antlers',
    'Forest mage',
    'Lantern crown',
    'Fox ears',
    'Scout lenses',
    'Woodland sound',
    'Leaf freckles',
    'Forest spirits',
  ],
  [
    'Snow puff',
    'Ice queen',
    'Polar cub',
    'Aurora helm',
    'Snow earmuffs',
    'Ski goggles',
    'Ice beats',
    'Frost flakes',
    'Blizzard ring',
  ],
  [
    'Lava horns',
    'Dragon rider',
    'Fire crown',
    'Volcano',
    'Bat wings',
    'Ember eyes',
    'Roar phones',
    'Fire streaks',
    'Flame circle',
  ],
  [
    'Angler light',
    'Pearl princess',
    'Octo pal',
    'Shark fin',
    'Crab claws',
    'Scuba diver',
    'Whale song',
    'Starfish kisses',
    'Reef bubbles',
  ],
  [
    'Dune explorer',
    'Cobra crown',
    'Prickly pear',
    'Ruby wrap',
    'Sun disk',
    'Sand shields',
    'Oasis radio',
    'Sun drops',
    'Desert sunrise',
  ],
  [
    'Moon walker',
    'Saturn rings',
    'Alien antennae',
    'Star princess',
    'Rocket launch',
    'Orbit visor',
    'Space radio',
    'Star freckles',
    'Cosmic orbit',
  ],
  [
    'Cherry bloom',
    'Panda ears',
    'Rice straw hat',
    'Lotus queen',
    'Paper crane',
    'Petal lenses',
    'Garden beats',
    'Flower blush',
    'Bloom magic',
  ],
  [
    'Spiky knit',
    'Fossil finder',
    'Egg shell',
    'Ptero pilot',
    'Bone crown',
    'Dino goggles',
    'Rex roar',
    'Paw prints',
    'Raptor tracks',
  ],
  [
    'Sea captain',
    'Deckhand',
    'Palm beach',
    'Set sail',
    'Treasure chest',
    'Spyglass',
    'Pirate radio',
    'Anchor ink',
    'High tide',
  ],
  [
    'Gem wizard',
    'Mining light',
    'Rose quartz',
    'Emerald king',
    'Unicorn',
    'Gem cutters',
    'Crystal echo',
    'Gem sparkle',
    'Prism glow',
  ],
  [
    'Clock topper',
    'Wind-up bot',
    'Tower crown',
    'Inventor',
    'Airship ace',
    'Brass goggles',
    'Gear box',
    'Cog paint',
    'Time warp',
  ],
  [
    'Frog prince',
    'Moon princess',
    'Swamp magic',
    'Lily light',
    'Dragonfly',
    'Pond lenses',
    'Frog chorus',
    'Moon dust',
    'Lunar glow',
  ],
  [
    'Trail guide',
    'Jaguar ears',
    'Sun feathers',
    'Macaw',
    'Temple steps',
    'Jungle specs',
    'Temple drums',
    'Jade marks',
    'Solar magic',
  ],
  [
    'Ringmaster',
    'Jester',
    'Big tent',
    'Rainbow curls',
    'Star springs',
    'Big top specs',
    'Show time',
    'Party dots',
    'Circus lights',
  ],
  [
    'Sheriff hat',
    'Train driver',
    'Cactus flower',
    'Ranch bow',
    'Lucky charm',
    'Dust goggles',
    'Trail tunes',
    'Deputy stars',
    'Gold rush',
  ],
  [
    'Flash band',
    'Rain cloud',
    'Storm knight',
    'Umbrella',
    'Bolt crown',
    'Storm visor',
    'Thunder bass',
    'Bolt streaks',
    'Electric arc',
  ],
]
// Height of the eye line relative to the square artwork. Open helmets
// wrap around the head, while crowns and closed caps rest on top.
const anchors = [
  [83, 96, 106, 93, 71],
  [102, 97, 69, 104, 99],
  [94, 87, 97, 88, 70],
  [110, 93, 81, 91, 65],
  [88, 82, 102, 96, 73],
  [85, 91, 92, 96, 79],
  [89, 99, 102, 98, 98],
  [98, 97, 77, 95, 103],
  [84, 71, 84, 80, 93],
  [101, 94, 101, 89, 97],
  [97, 91, 104, 104, 101],
  [105, 99, 99, 103, 88],
  [95, 103, 104, 94, 85],
  [101, 91, 98, 95, 78],
  [93, 69, 97, 91, 95],
  [103, 101, 105, 89, 78],
  [96, 96, 74, 99, 91],
  [89, 94, 90, 89, 97],
]
const kinds = [
  'Hat',
  'Hat',
  'Hat',
  'Hat',
  'Hat',
  'Goggles',
  'Headphones',
  'Face paint',
  'Aura',
]
const prices = [18, 28, 35, 46, 56, 32, 40, 12, 50]
export const extras = collections.flatMap((names, world) =>
  names.map((name, i) => ({
    name,
    world,
    id: 19 + world * 9 + i,
    type: 'mask',
    kind: kinds[i],
    price: prices[i],
    anchor: i < 5 ? anchors[world][i] / 100 : 0.5,
    span: i < 5 ? 0.39 : 0.3,
    file: i < 5 ? './wear/' + (world * 5 + i) + '.webp' : null,
  })),
)

const palettes = [
  ['1378ed', '81faff'],
  ['ff4091', 'ffd381'],
  ['009874', 'd5ff65'],
  ['5274f5', 'a0fbff'],
  ['e83824', 'ffc841'],
  ['00adaa', 'ffcf34'],
  ['db6813', 'ffed75'],
  ['7c21e4', '59f5ff'],
  ['f63480', 'ffd9d9'],
  ['2c9c27', 'c3ff54'],
  ['b40e42', 'ffcb50'],
  ['7938ea', 'f5a6ff'],
  ['ad5219', 'ffce66'],
  ['4934ae', '53ffb6'],
  ['008664', 'ffd446'],
  ['ee2752', 'ffe05e'],
  ['ac4a17', 'ffe686'],
  ['2d52f1', 'fff14e'],
]
// A tiny vector emblem for each world. Coordinates centered on (0,0).
const star = 'M0 -30 9 -10 30 -9 14 6 19 28 0 16 -19 28 -14 6 -30 -9 -9 -10Z'
const sun =
  'M0 -33 7 -19 23 -24 19 -7 33 0 19 8 23 24 7 19 0 33 -7 19 -23 24 -19 7 -33 0 -19 -7 -23 -24 -7 -19Z'
const symbols = [
  'M-30 28Q-21 -32 28 -30Q32 -14 21 0L9 1 16 5Q4 21 -14 19L10 -12Z',
  'M0 28C-64 -21 -16 -42 0 -16C18 -42 61 -20 0 28Z',
  'M-25 24Q-37 -25 28 -29Q32 21 -12 22L10 -8Z',
  'M-4 -32H4L6 -10 26 -20 30 -12 11 0 30 12 26 20 6 10 4 32H-4L-6 10 -26 20 -30 12 -11 0 -30 -12 -26 -20 -6 -10Z',
  'M0 -34Q33 -5 21 18Q4 39 -19 23Q-34 9 -19 -15L-13 -1Q1 -7 0 -34Z',
  star,
  sun,
  star,
  'M0 -15C-26 -47 -44 -8 -17 0C-45 7 -22 45 0 15C25 46 45 9 17 0C46 -8 20 -47 0 -15Z',
  'M0 -5C22 -4 36 31 9 24H-8C-35 30 -21 -5 0 -5 M-27 -12a6 9 0 1 0 12 0a6 9 0 1 0 -12 0 M-6 -21a6 9 0 1 0 12 0a6 9 0 1 0 -12 0M15 -12a6 9 0 1 0 12 0a6 9 0 1 0 -12 0',
  'M-4 -15V-29H4V-15H17V-8H4V16Q18 12 19 2L32 6Q24 25 0 30Q-24 25 -32 6L-19 2Q-18 12 -4 16V-8H-17V-15Z',
  'M-31 -8 -17 -25H17L31 -8 0 31Z',
  sun,
  'M8 -30A31 31 0 1 0 29 16A25 25 0 0 1 8 -30Z',
  'M0 -32 28 0 0 32 -28 0Z',
  star,
  star,
  'M0 -31H27L6 -5H23L-16 34 -7 7H-25Z',
]

function effect(item) {
  const { world: w, kind } = item
  const [base, light] = palettes[w].map((c) => '#' + c)
  const charm = (x, y, k = 1) =>
    `<use href="#badge" transform="translate(${x} ${y}) scale(${k})"/>`
  const pair = (s) =>
    `<g>${s}</g><g transform="translate(480 0) scale(-1 1)">${s}</g>`
  const gradient = (name, colors) =>
    `<linearGradient id="${name}" x2="0" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
  const rim = (shape) =>
    ['#18123e', 'url(#rim)', 'url(#metal)']
      .map(
        (color, i) =>
          `<g stroke="${color}" stroke-width="${[36, 27, 13][i]}" fill="none">${shape}</g>`,
      )
      .join('')
  let body
  if (kind === 'Face paint') {
    body = pair(
      `${charm(142, 300, 0.85)}${charm(182, 295, 0.34)}<circle cx="175" cy="317" r="6" fill="${light}"/><circle cx="109" cy="286" r="5" fill="white"/>`,
    )
  } else if (kind === 'Aura') {
    body = `<path d="M40 237Q44 58 240 58T440 237" fill="none" stroke="${light}" stroke-width="6" stroke-dasharray="3 19"/>${charm(240, 57, 1.28)}${pair(charm(139, 80, 0.86) + charm(68, 145, 0.66) + charm(40, 228, 0.46) + charm(24, 285, 0.3))}`
  } else if (kind === 'Headphones') {
    body =
      rim('<path d="M64 246C20 -45 460 -45 416 246"/>') +
      pair(
        `<rect x="38" y="183" width="72" height="133" rx="32" fill="#191535" stroke="url(#metal)" stroke-width="7"/><rect x="16" y="195" width="64" height="111" rx="30" fill="url(#rim)" stroke="#142250" stroke-width="6"/>${charm(50, 251, 0.77)}`,
      )
  } else {
    const scuba = w === 5
    const rx = [0, 7, 17].includes(w)
      ? 22
      : [3, 4, 9, 11, 14, 17].includes(w)
        ? 12
        : 51
    const lens = scuba
      ? '<path d="M103 205Q103 181 131 181H349Q377 181 377 205V270Q377 294 351 294H286Q269 293 256 269Q240 245 224 269Q211 293 194 294H129Q103 294 103 270Z"/>'
      : pair(`<rect x="115" y="191" width="106" height="98" rx="${rx}"/>`)
    const tube = scuba
      ? rim('<path d="M406 63V277Q406 344 357 344H329"/>') +
        '<rect x="382" y="38" width="48" height="43" rx="10" fill="#ff6942" stroke="#fff0ab" stroke-width="6"/><circle cx="367" cy="95" r="14" stroke="white" stroke-width="4" fill="#8dfcff66"/><circle cx="333" cy="51" r="9" fill="#a9f8ff"/>'
      : ''
    body =
      tube +
      rim(
        '<path d="M77 236H110M370 236H403"/>' +
          (scuba ? '' : '<path d="M219 233Q240 216 261 233"/>'),
      ) +
      rim(lens) +
      `<g fill="url(#glass)" fill-opacity=".28">${lens}</g>` +
      pair(
        `<path d="M141 225Q145 213 162 213" stroke="white" stroke-opacity=".8" stroke-width="7" fill="none"/>${charm(93, 222, 0.82)}`,
      )
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480" stroke-linecap="round" stroke-linejoin="round"><defs>
 ${gradient('rim', [light, base, '#241456', base])}${gradient('metal', ['#fff', light, base, light])}${gradient('glass', ['#0573ed', '#fff', '#30fafa'])}
 <path id="badge" d="${symbols[w]}" stroke="#fff5c6" stroke-width="4" fill="url(#metal)"/></defs>${body}</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
export const wearSrc = (item) => item.file ?? effect(item)
