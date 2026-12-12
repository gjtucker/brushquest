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
  chapters,
  worldSize,
  stops,
  completed,
  accessible,
  paths,
  trip,
  gear,
  nextStage,
  baseFor,
  eyes,
} from './journey.js'
const $ = (s) => document.querySelector(s)
const wide = [
  [10, 55],
  [31, 28],
  [32, 82],
  [64, 28],
  [68, 82],
  [90, 55],
]
const tall = [
  [50, 85],
  [18, 67],
  [82, 67],
  [18, 36],
  [82, 36],
  [50, 16],
]
function pointsFor(points, chapter, portrait = false) {
  if (!chapter) return points
  const swing = [0, -1, 1, -0.5, 0.8, -0.8, 0.5][chapter]
  return points.map(([x, y], i) =>
    portrait
      ? [
          x + swing * [12, 1, -4, 5, -1, -12][i],
          y + swing * [0, -4, 4, -4, 4, 0][i],
        ]
      : [
          x + swing * [0, 3, -2, 4, -2, 0][i],
          y + swing * [14, 3, -4, 4, -3, -14][i],
        ],
  )
}
function trail(points, base, done, layout) {
  return `<svg class="${layout}-line" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${paths(
    base,
  )
    .map(([i, j]) => {
      const [x, y] = points[i],
        [u, v] = points[j]
      const curve =
        layout === 'wide'
          ? `C${x + (u - x) * 0.48} ${y + 8} ${u - (u - x) * 0.48} ${v - 7}`
          : `C${x + 6} ${(v + y) / 2} ${u - 5} ${(v + y) / 2}`
      return `<path class="${done.has(base + i) ? 'lit' : ''}" d="M${x} ${y} ${curve} ${u} ${v}"/>`
    })
    .join('')}</svg>`
}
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
  save,
}) {
  const done = completed(player),
    mask = gear(player, 'mask')
  const avatar =
    player.costume != null && player.costume >= 0
      ? player.costume >= 6
        ? './art/baby' + (player.costume - 6) + '.webp'
        : './friend' + player.costume + '.webp'
      : './finn.webp'
  let current, chapter
  function chapterOf(id) {
    return player.routes?.[id] ?? 0
  }
  function atlas() {
    popup(
      'Choose a world',
      `<div class="atlas">${worlds.map((w) => `<button data-id="${w.id}" style="background-image:linear-gradient(transparent 10%,#03154edb),url(${w.background})"><small>${[...done].filter((n) => Math.floor(n / worldSize) === w.id).length}/${worldSize}</small><span>${w.name}</span></button>`).join('')}</div>`,
    )
    modal.className = 'atlas-window'
    document
      .querySelectorAll('.atlas button')
      .forEach((b) => (b.onclick = () => draw(+b.dataset.id)))
  }
  function regions() {
    popup(
      worlds[current].name,
      `<p>Find a treasure chest to open the next chapter. You can return for other paths anytime.</p><div class="chapters">${chapters
        .map(([name], i) => {
          const n = baseFor(current, i),
            open = accessible(done, n)
          return `<button class="secondary" aria-pressed="${i === chapter}" data-chapter="${i}" ${open ? '' : 'disabled'}>${i + 1}. ${name}<span>${open ? [...done].filter((x) => x >= n && x < n + stops).length + '/6' : icon(Lock, 16)}</span></button>`
        })
        .join('')}</div>`,
    )
    document
      .querySelectorAll('[data-chapter]')
      .forEach((b) => (b.onclick = () => draw(current, +b.dataset.chapter)))
  }
  function draw(id, area) {
    modal.close()
    current = (id + worlds.length) % worlds.length
    chapter = area ?? chapterOf(current)
    const w = worlds[current],
      base = baseFor(current, chapter)
    player.mapBase = base
    player.routes ??= {}
    player.routes[current] = chapter
    save()
    const selected = nextStage(done, base, player.lastStop)
    const backdrop = new URL(w.background, document.baseURI).href
    document.body.style.setProperty('--world', 'url(' + backdrop + ')')
    document.body.classList.add('in-world')
    document.body.dataset.world = current
    document.body.style.setProperty('--tone', tones[current])
    const horizontal = pointsFor(wide, chapter),
      vertical = pointsFor(tall, chapter, true)
    const nodes = horizontal
      .map(([x, y], i) => {
        const n = base + i,
          active = n === selected,
          cleared = done.has(n),
          open = accessible(done, n),
          goal = i === 5
        const title = trip(n).title
        const place =
          i === 0
            ? art('sky', 3)
            : i === 4
              ? art('baby', current)
              : current === 0
                ? art('sky', (i - 1 + chapter) % 3)
                : art('place', w.landmarks[(i - 1 + chapter) % 3])
        const rock = w.island
          ? './island' + w.island + '.webp'
          : './prop' + (i % 4) + '.webp'
        const hero = `<span class="traveller ${avatar.includes('finn') ? '' : 'buddy'}"><img src="${avatar}" alt="">${mask && avatar.includes('finn') ? '<img class="hero-mask" style="--eyes:' + eyes[mask.id] + '%" src="./mask' + mask.id + '.webp" alt="">' : ''}</span>`
        return `<button style="--x:${x}%;--y:${y}%;--mx:${vertical[i][0]}%;--my:${vertical[i][1]}%" data-stop="${i}" aria-label="${i + 1}. ${title}, ${cleared ? 'replay' : open ? 'available' : 'locked'}" class="isle stop${i} ${goal ? 'treasure' : ''} ${active ? 'current' : cleared ? 'cleared' : open ? 'choice' : 'future'}">
    <span class="dock"><img class="rock" src="${rock}" alt="">
    ${goal ? `<span class="glints" aria-hidden="true"></span><img class="chest" src="${cleared ? './art/sky4.webp' : './prop4.webp'}" alt="">` : active ? hero : '<span class="landmark">' + place + '</span>'}
    <span class="stop-name">${title}</span>
    <span class="medal">${cleared ? icon(Check, 28) : i + 1}${open ? '' : '<small>' + art('ui', 4) + '</small>'}</span></span></button>`
      })
      .join('')
    const nextChapter = chapter < chapters.length - 1
    const left = Array.from({ length: stops }, (_, i) => base + i).filter(
      (n) => !done.has(n),
    ).length
    main.innerHTML = `<section class="journey" data-area="${chapter}">
   ${sparks(22)}<div class="wind" aria-hidden="true">${art('sky', 5)}${art('sky', 5)}</div>
   <div class="world-heading">
    <div class="selectors"><button class="atlas-link">World ${current + 1} of ${worlds.length} ${icon(ChevronDown, 15)}</button>
    <button class="atlas-link region">Ch. ${chapter + 1} · ${chapters[chapter][0]}${left < stops ? ' · ' + (stops - left) + '/6' : ''} ${icon(ChevronDown, 15)}</button></div>
    <div class="world-switch"><button class="round" aria-label="Previous world">${icon(ChevronLeft, 27)}</button><h1>${w.name}</h1><button aria-label="Next world" class="round">${icon(ChevronRight, 27)}</button></div>
   </div>
   <div class="trail">${trail(horizontal, base, done, 'wide')}${trail(vertical, base, done, 'tall')}${nodes}</div>
   <div class="map-actions">
    <button id="start" class="cta">${icon(Play, 26)}${selected != null ? 'Start brushing' : nextChapter ? 'Next chapter' : 'Explore worlds'}</button>
    <div class="links"><button class="link" id="show3d">${icon(Box, 20)}3D guide</button><a class="link purse" href="#shop" aria-label="Shop · ${player.coins} coins">${art('drop', 10)}${player.coins} · Shop</a><button class="link" id="help">${icon(CircleHelp, 20)}How to play</button></div>
   </div></section>`
    if (document.body.classList.contains('advanced')) {
      const actor = $('.traveller')
      const old = document.querySelector(
        '[data-stop="' + (player.lastStop - base) + '"]',
      )
      if (
        old &&
        actor &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        const from = old.getBoundingClientRect(),
          to = $('.current').getBoundingClientRect()
        actor.animate(
          [
            {
              translate: from.x - to.x + 'px ' + (from.y - to.y) + 'px',
              opacity: 0.3,
            },
            { translate: '0px 0px' },
          ],
          { duration: 820, easing: 'ease-in-out' },
        )
      }
      document.body.classList.remove('advanced')
    }
    let touch
    $('.journey').addEventListener(
      'touchstart',
      (e) => {
        touch = e.touches.length === 1 ? e.touches[0] : null
      },
      { passive: true },
    )
    $('.journey').addEventListener(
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
    $('.region').onclick = regions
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
      selected != null
        ? play(selected)
        : nextChapter
          ? draw(current, chapter + 1)
          : atlas()
    document.querySelectorAll('[data-stop]').forEach(
      (b, i) =>
        (b.onclick = () => {
          const n = base + i
          if (accessible(done, n)) return play(n)
          const names = paths(base)
            .filter(([, to]) => i === to)
            .map(([from]) => trip(base + from).title)
          popup(
            trip(n).title,
            `<div class="prize">${i === 5 ? art('sky', 4) : art('baby', current)}</div><p>Finish ${names.join(' or ')} to unlock this ${i === 5 ? 'treasure and earn 10 extra coins' : 'stop'}.</p><button class="cta">Got it!</button>`,
          )
          $('dialog .cta').onclick = () => modal.close()
        }),
    )
  }
  const base = player.mapBase || 0
  draw(Math.floor(base / worldSize), Math.floor((base % worldSize) / stops))
}
