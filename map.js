import { sparks, art, tones } from './magic.js'
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Lock,
  Play,
  Box,
  CircleHelp,
} from 'lucide'
import {
  worlds,
  brushes,
  trip,
  progressOf,
  length,
  gearArt,
  gear,
} from './journey.js'
const $ = (s) => document.querySelector(s)
export function mapScreen({
  player,
  icon,
  main,
  modal,
  popup,
  play,
  demo,
  help,
  chime,
}) {
  const completed = progressOf(player)
  const next = Math.min(completed, length - 1)
  let current = Math.floor(next / 4)
  const openWorld = Math.floor(completed / 4)
  const mask = gear(player, 'mask')
  const avatar =
    player.costume >= 0
      ? player.costume >= 6
        ? './art/baby' + (player.costume - 6) + '.webp'
        : './friend' + player.costume + '.webp'
      : './finn.webp'
  function atlas() {
    popup(
      'Choose a world',
      `<div class="atlas">${worlds
        .map(
          (
            w,
          ) => `<button data-id="${w.id}" style="background-image:linear-gradient(transparent 10%,#03154edb),url(${w.background})">
  <small>${w.id > openWorld ? icon(Lock, 15) : w.id < openWorld ? icon(Check, 16) : 'Now'}</small><span>${w.name}</span></button>`,
        )
        .join('')}</div>`,
    )
    modal.className = 'atlas-window'
    document
      .querySelectorAll('.atlas button')
      .forEach((b) => (b.onclick = () => draw(+b.dataset.id)))
  }
  function draw(id) {
    modal.close()
    current = (id + worlds.length) % worlds.length
    const w = worlds[current],
      base = current * 4
    const locked = current > openWorld
    const stage = base + Math.max(0, Math.min(3, completed - base))
    const finished = current < openWorld
    // CSS variables resolve URLs relative to the consuming stylesheet.
    const backdrop = new URL(w.background, document.baseURI).href
    document.body.style.setProperty('--world', 'url(' + backdrop + ')')
    document.body.classList.add('in-world')
    document.body.dataset.world = current
    document.body.style.setProperty('--tone', tones[current])
    const nodes = w.stops
      .map((title, i) => {
        const n = base + i,
          active = n === completed
        const place =
          i === 0
            ? art('sky', 3)
            : current === 0
              ? art('sky', i - 1)
              : art('place', (current - 1) * 3 + i - 1)
        return `<button data-stop="${i}" aria-label="${i + 1}. ${title}${n > completed ? ', locked' : active ? ', next brushing' : ', replay'}" class="isle stop${i} ${active ? 'current' : n < completed ? 'cleared' : 'future'}">
    <img class="rock" src="${current ? './island' + current + '.webp' : './prop' + i + '.webp'}" alt="">
    ${active ? `<span class="traveller ${!avatar.includes('finn') ? 'buddy' : ''}"><img src="${avatar}" alt="">${mask && avatar.includes('finn') ? '<img class="hero-mask" style="--eyes:' + [61, 62, 58, 59, 56, 60, 61, 56, 56, 62][mask.id] + '%" src="./mask' + mask.id + '.webp" alt="">' : ''}</span>` : ''}
    ${active ? '' : '<span class="landmark">' + place + '</span>'}
    <span class="stop-name">${title}</span>
    <div class="medal">${n < completed ? icon(Check, 36) : i + 1}${n > completed ? `<small>${art('ui', 4)}</small>` : ''}</div>
    </button>`
      })
      .join('')
    main.innerHTML = `<section class="journey">
   ${sparks(22)}<div class="wind" aria-hidden="true">${art('sky', 5)}${art('sky', 5)}</div>
   <div class="world-heading">
    <button class="atlas-link">World ${current + 1} of ${worlds.length} ${icon(ChevronDown, 17)}</button>
    <div class="world-switch"><button class="round" aria-label="Previous world">${icon(ChevronLeft, 27)}</button><h1>${w.name}</h1><button aria-label="Next world" class="round">${icon(ChevronRight, 27)}</button></div>
   </div>
   <div class="trail">
    <svg class="wide-line" viewBox="0 0 1000 400" preserveAspectRatio="none"><path d="M98 252 C190 285 175 128 300 128 S390 245 500 245 S590 125 700 125 S820 260 904 225"/></svg>
    <svg class="tall-line" viewBox="0 0 400 600" preserveAspectRatio="none"><path d="M92 488 C130 400 258 538 286 401 S55 396 88 276 S224 286 298 198 S217 54 144 114"/></svg>
    ${nodes}
    <button class="isle treasure" aria-label="World treasure"><img class="rock" src="${current ? './island' + current + '.webp' : './prop2.webp'}" alt=""><span class="glints" aria-hidden="true"></span><img class="chest" src="${finished ? './art/sky4.webp' : './prop4.webp'}" alt=""><span class="stop-name">Treasure</span>${finished ? '<b>' + icon(Check) + '</b>' : ''}</button>
   </div>
   <div class="map-actions">
    <button id="start" class="cta">${locked ? icon(Lock) : icon(Play, 26)}${locked ? 'Back to my path' : finished ? 'Play again' : 'Start brushing'}</button>
    <div class="links"><button class="link" id="show3d">${icon(Box, 20)}3D guide</button><button class="link" id="help">${icon(CircleHelp, 20)}How to play</button></div>
   </div>
  </section>`
    if (document.body.classList.contains('advanced')) {
      const traveller = $('.traveller')
      if (
        traveller &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        const previous = stage % 4 ? $('.stop' + ((stage % 4) - 1)) : null
        const from = previous?.getBoundingClientRect(),
          to = $('.current').getBoundingClientRect()
        const dx = from ? from.left - to.left : -110,
          dy = from ? from.top - to.top : 60
        traveller.animate(
          [
            { translate: dx + 'px ' + dy + 'px', opacity: 0.25 },
            {
              translate: dx * 0.6 + 'px ' + (dy * 0.4 - 50) + 'px',
              opacity: 1,
            },
            { translate: '0px 0px' },
          ],
          { duration: 950, easing: 'ease-in-out' },
        )
      }
      document.body.classList.remove('advanced')
    }
    const surface = $('.journey')
    let touch
    surface.addEventListener(
      'touchstart',
      (e) => {
        touch = e.touches.length === 1 ? e.touches[0] : null
      },
      { passive: true },
    )
    surface.addEventListener(
      'touchend',
      (e) => {
        if (!touch) return
        const dx = e.changedTouches[0].clientX - touch.clientX,
          dy = e.changedTouches[0].clientY - touch.clientY
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 2) {
          chime(587, 880)
          draw(current + Math.sign(-dx))
        }
      },
      { passive: true },
    )
    $('.atlas-link').onclick = atlas
    document.querySelectorAll('.world-switch button').forEach(
      (b, i) =>
        (b.onclick = () => {
          chime(640)
          draw(current + (i ? 1 : -1))
        }),
    )
    $('#show3d').onclick = demo
    $('#help').onclick = help
    $('#start').onclick = () =>
      locked ? draw(openWorld) : play(finished ? base : stage)
    document.querySelectorAll('[data-stop]').forEach(
      (b, i) =>
        (b.onclick = () => {
          const n = base + i
          if (n <= completed) {
            play(n)
            return
          }
          popup(
            trip(n).title,
            `<p>Finish ${trip(n - 1).title} in ${trip(n - 1).world.name} to unlock this stop.</p><button class="cta">My next stop</button>`,
          )
          $('dialog .cta').onclick = () => draw(openWorld)
        }),
    )
    $('.treasure').onclick = () => {
      const reward = brushes[current + 2]
      popup(
        reward.name,
        `<div class="gear-preview">${gearArt(reward)}</div><p>${finished ? 'You found this brush! Find it in your gear.' : 'Finish all four stops in ' + w.name + ' to unlock this toothbrush.'}</p>
      ${finished ? '<a class="cta" href="#rewards">My gear</a>' : '<button class="cta">Got it!</button>'}`,
      )
      if (!finished) $('dialog .cta').onclick = () => modal.close()
    }
  }
  draw(current)
}
