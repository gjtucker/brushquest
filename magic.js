export const companions = [
  'Sunny',
  'Poppy',
  'Sprig',
  'Flurry',
  'Ember',
  'Bubbles',
  'Dune',
  'Cosmo',
  'Petal',
  'Chomp',
  'Skipper',
  'Twinkle',
  'Tick',
  'Puddle',
  'Sol',
  'Toot',
  'Clover',
  'Flash',
]
export const tones = [
  '#2bdfff',
  '#ff8ed4',
  '#6dff9a',
  '#94deff',
  '#ff8447',
  '#be96ff',
  '#ffd45c',
  '#d490ff',
  '#ffb2d5',
  '#68efa8',
  '#ffab4b',
  '#cb91ff',
  '#ffca58',
  '#80ffd9',
  '#ffdd62',
  '#ff7799',
  '#ffa960',
  '#aa94ff',
]
export const reduced = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches
export const art = (type, id, alt = '') =>
  `<img src="./art/${type}${id}.webp" alt="${alt}" draggable="false">`
export const chestColors = ['Purple', 'Teal', 'Ruby red']
export function chestArt(id, open = false) {
  const color = id % chestColors.length
  if (!open) return art('chest', color)
  return color === 0 ? art('sky', 4) : art('open', color)
}
export function sparks(count) {
  return (
    '<div class="dust" aria-hidden="true">' +
    Array.from(
      { length: count },
      (_, i) =>
        `<i style="left:${(i * 61 + 4) % 99}%;top:${(i * 37 + 5) % 97}%;--s:${6 + (i % 4) * 3}px;animation-delay:-${((i * 7) % 17) / 4}s"></i>`,
    ).join('') +
    '</div>'
  )
}
function animate(el, frames, options) {
  if (reduced()) return
  el?.animate(frames, options)
}
export function bounce(el) {
  animate(
    el,
    [
      { scale: 1 },
      { scale: 1.17, offset: 0.35 },
      { scale: 0.98, offset: 0.78 },
      { scale: 1 },
    ],
    { duration: 450, easing: 'ease-out' },
  )
}
export function burst(x, y, amount = 16, confetti = false) {
  if (reduced()) return
  const parent = document.querySelector('dialog[open]') || document.body
  if (parent !== document.body) {
    const rect = parent.getBoundingClientRect()
    x -= rect.left
    y -= rect.top
  }
  for (let i = 0; i < amount; i++) {
    const a = (Math.PI * 2 * i) / amount
    const dx =
      Math.cos(a) *
      (confetti ? innerWidth * 0.52 : 84) *
      (0.5 + Math.random() * 0.8)
    const dy =
      Math.sin(a) *
      (confetti ? innerHeight * 0.46 : 76) *
      (0.5 + Math.random() * 0.8)
    const piece = document.createElement('i')
    piece.className = confetti ? 'confetti' : 'spark'
    piece.style.cssText = `left:${x}px;top:${y}px;background:${['#ffdd52', '#fff', '#6affe1', '#ff92b2', '#68caff'][i % 5]}`
    parent.append(piece)
    const frames = [
      { transform: 'scale(.1)', opacity: 0 },
      { opacity: 1, offset: 0.09 },
      {
        transform: `translate(${dx}px,${dy}px) rotate(${i * 53}deg)`,
        opacity: 1,
        offset: 0.65,
      },
      {
        transform: `translate(${dx * 1.25}px,${dy * 1.15 + (confetti ? 220 : 30)}px) rotate(${180 + i * 60}deg) scale(.15)`,
        opacity: 0,
      },
    ]
    const animation = piece.animate(frames, {
      duration: (confetti ? 1600 : 580) + Math.random() * 320,
      easing: 'cubic-bezier(.17,.6,.45,1)',
      fill: 'both',
    })
    animation.onfinish = () => piece.remove()
  }
}
export function center(el) {
  const box = el.getBoundingClientRect()
  return [box.left + box.width / 2, box.top + box.height / 2]
}
export function fly(source, target, html) {
  if (reduced() || !source || !target) return
  let [x, y] = center(source)
  if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) {
    x = innerWidth / 2
    y = innerHeight / 2
  }
  const [u, v] = center(target)
  const pellet = document.createElement('div')
  pellet.className = 'flying'
  pellet.innerHTML = html
  document.querySelector('main').append(pellet)
  const dx = u - x,
    dy = v - y
  pellet.style.left = x + 'px'
  pellet.style.top = y + 'px'
  burst(x, y, 10)
  const anim = pellet.animate(
    [
      { transform: 'scale(.15) rotate(-35deg)' },
      {
        transform: `translate(${dx * 0.28}px,${Math.min(-55, dy * 0.5)}px) rotate(20deg) scale(1.22)`,
        offset: 0.44,
      },
      { transform: `translate(${dx}px,${dy}px) scale(.36)` },
    ],
    { duration: 730, easing: 'cubic-bezier(.35,.08,.35,1)', fill: 'both' },
  )
  anim.onfinish = () => {
    pellet.remove()
    if (target.isConnected) {
      bounce(target)
      burst(u, v, 8)
    }
  }
}
export const buddy = (id, src = './art/baby' + id + '.webp') =>
  `<div class="incubator" style="--tone:${tones[id]}" aria-hidden="true"><div class="hatchling"><img src="${src}" alt=""></div><div class="egg"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="nest"></div></div>`
// The egg belongs to the round that first brings a friend along. In every
// other round the friend is already out, catching what the player collects.
export function hatch(step, fresh = true) {
  const el = document.querySelector('.incubator')
  if (!el) return
  if (!fresh) {
    el.classList.add('hatched', 'pal')
    if (step) bounce(el)
    return
  }
  el.style.setProperty('--growth', step / 6)
  el.classList.toggle('cracking', step >= 2)
  el.classList.toggle('hatched', step >= 5)
  if (step) bounce(el)
  if (step === 5) burst(...center(el), 22)
}
