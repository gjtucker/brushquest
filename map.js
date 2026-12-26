import { atmosphere, skyClock } from './skies.js'
import {
  bossStage,
  creature,
  guardianName,
  growth,
  companionText,
} from './legends.js'
import { wearSrc } from './wearables.js'
import { art, chestArt, tones, companions, sparks, burst } from './magic.js'
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Lock,
  Play,
  Box,
  Gift,
  CircleHelp,
  Plus,
  Minus,
  LocateFixed,
  Map as MapIcon,
  Compass,
  Flag,
  Move,
  Timer,
  Video,
} from 'lucide'
import {
  worlds,
  worldFor,
  worldProgress,
  locationOf,
  stops,
  completed,
  accessible,
  paths,
  trip,
  gear,
  nextStage,
  baseFor,
  requiredStops,
  nextRegions,
} from './journey.js'
import { geography, viewport } from './voyage.js'
import { quest, claim, discover, bounty } from './relics.js'
const $ = (s) => document.querySelector(s)
const xy = ([x, y]) => 'left:' + x + 'px;top:' + y + 'px'
const camps = [0, 1, 2, 3, 4, 4, 5]
const buildings = [
  'Base camp',
  'The wishing tree',
  'Trading post',
  'The wizard’s workshop',
  'Star fountain',
  'The lookout',
  'Royal castle',
]
const stories = [
  '',
  'My friends rest inside this tree. Choose one to travel with you!',
  'Bring your coins to the trading post for a new brush or AR gear.',
  'Want to see how the brush moves? I can show you the secret of all six zones.',
  'Every badge you earn makes a star shine a little brighter. Let’s see yours!',
  'From here we can see all 18 worlds. Where shall we fly next?',
  'You found the castle! I’ll show you the way to the royal treasure.',
]
const quote = [
  'The wind scattered my feathers across the islands.',
  'A candy cloud burst and scattered my sweets!',
  'My little lights escaped during the night.',
  'Three special snowflakes flew away in the blizzard.',
  'Help me light the mountain beacons!',
  'The tide swept my collection out to sea.',
  'The sun has lost three of its rays!',
  'A meteor shower swept through my observatory.',
  'The spring breeze scattered my blossoms.',
  'My eggs rolled out of the nest!',
  'The pirates left a trail of treasure.',
  'I need three crystals to light up the cave.',
  'My clock is missing a few gears.',
  'My lily garden needs your help.',
  'The temple needs three sunstones to shine again.',
  'I dropped my juggling balls before the show!',
  'The sheriff lost three badges on the trail.',
  'My lightning bolts escaped in the storm!',
]
function roads(done, w, { islands, points, bounds }) {
  const { id, crossings } = w
  let bridges = '',
    lanes = ''
  const road = (a, b, lit, bridge, bend) => {
    const [x, y] = a,
      [u, v] = b
    const path =
      'M' +
      x +
      ' ' +
      y +
      ' Q' +
      ((x + u) / 2 + bend) +
      ' ' +
      ((y + v) / 2 + Math.abs(bend)) +
      ' ' +
      u +
      ' ' +
      v
    return `<g class="${bridge ? 'crossing' : 'lane'} ${lit ? 'lit' : ''}"><path d="${path}"/><path d="${path}"/><path d="${path}"/></g>`
  }
  for (const [c, stop, d] of crossings) {
    const a = points(c)[stop],
      b = points(d)[0]
    const live = accessible(done, baseFor(id, d), w)
    bridges += road(a, b, live, true, Math.sign(b[0] - a[0]) * 52)
  }
  islands.forEach((_, c) => {
    const base = baseFor(id, c)
    const places = points(c)
    for (const [from, to] of paths(base, w)) {
      const lit = done.has(base + from)
      lanes += road(places[from], places[to], lit, false, to % 2 ? -37 : 37)
    }
  })
  const { left, top, right, bottom } = bounds
  const width = right - left,
    height = bottom - top
  return `<svg class="roads" style="${xy([left, top])};width:${width}px;height:${height}px" viewBox="${left} ${top} ${width} ${height}" aria-hidden="true">${bridges + lanes}</svg>`
}
export function mapScreen({
  player,
  icon,
  main,
  modal,
  popup,
  play,
  quickBrush,
  fx,
  demo,
  help,
  snake,
  chime,
  save,
}) {
  const done = completed(player),
    mask = gear(player, 'mask')
  const avatar =
    player.costume != null && player.costume >= 0
      ? player.costume >= 6
        ? creature(
            player.costume - 6,
            growth(worldFor(player.costume - 6, player), done),
          )
        : './friend' + player.costume + '.webp'
      : './finn.webp'
  const maps = worlds.map((w) => worldFor(w.id, player))
  let stopClock,
    current,
    titles,
    chapter,
    view,
    focus,
    visitor,
    w,
    islands,
    middle,
    points
  const count = (world, c) =>
    world.pins.filter((i) => done.has(baseFor(world.id, c) + i)).length
  const total = (world) => worldProgress(done, world)
  const camp = (i) =>
    !i ? 0 : i === titles.length - 1 && i > 2 ? 6 : 1 + ((i - 1) % 5)
  function atlas() {
    popup(
      'Choose a world',
      `<div class="atlas">${maps.map((w) => `<button data-id="${w.id}" style="background-image:linear-gradient(transparent 24%,#03154ef2 96%),url(${w.thumbnail})"><small>${total(w)}/${w.size}</small><b>${w.islands.length} islands</b><span>${w.name}</span></button>`).join('')}</div>`,
    )
    modal.className = 'atlas-window'
    document
      .querySelectorAll('.atlas button')
      .forEach((b) => (b.onclick = () => draw(+b.dataset.id)))
  }
  function regions() {
    popup(
      worlds[current].name,
      `<p>${titles.length} islands · ${total(w)} of ${w.size} quests complete</p><button class="guardian-link" data-boss><img src="${creature(current, 3)}" alt=""><span>${guardianName(current)}<small>${done.has(bossStage(w)) ? 'Rescued · revisit' : 'Guardian quest'} · ${titles.at(-1)}</small></span></button><div class="chapters">${titles
        .map((name, i) => {
          const n = baseFor(current, i)
          return `<button class="secondary" aria-pressed="${i === focus}" data-chapter="${i}">${i + 1}. ${name}<span>${accessible(done, n, w) ? count(w, i) + '/' + w.pins.length : icon(Lock, 16)}</span></button>`
        })
        .join(
          '',
        )}</div><button id="overview" class="secondary">${icon(MapIcon, 18)} See the whole map</button>`,
    )
    document
      .querySelectorAll('[data-chapter]')
      .forEach((b) => (b.onclick = () => visit(+b.dataset.chapter)))
    $('[data-boss]').onclick = () => visit(titles.length - 1)
    $('#overview').onclick = () => {
      modal.close()
      view.overview()
    }
  }
  function meeting(i) {
    if (i === 0) return hunt()
    const island = i
    i = camp(i)
    const labels = [
      '',
      'My gear',
      'Visit shop',
      'Show me',
      'My badges',
      'Travel',
      'Find treasure',
    ]
    popup(
      buildings[i],
      `<div class="speaker">${art('baby', current)}<div>${stories[i]}</div></div><button class="cta">${labels[i]}</button>`,
    )
    $('dialog .cta').onclick = () => {
      if (i === 3) return demo()
      if (i === 5) return atlas()
      modal.close()
      if (i === 6) landing(island, 5)
      else location.hash = ['', '#rewards', '#shop', '', '#progress'][i]
    }
  }
  function hunt() {
    const id = current,
      q = quest(player, id),
      w = worlds[id]
    const name = companions[id],
      next = q.islands.find((c) => !q.found(c))
    popup(
      name + '’s quest',
      `<div class="speaker"><img src="${creature(id, growth(maps[id], done))}" alt=""><div>${q.claimed ? 'Thanks, explorer! You found all three.' : q.count === 3 ? 'You did it! Here’s your treasure.' : quote[id] + ' Can you find my three ' + w.item + '?'}</div></div>
   <small>${companionText(maps[id], done)}</small><div class="finds">${q.islands.map((c) => `<button data-hint="${c}" class="${q.found(c) ? 'found' : ''}">${art('drop', id)}${titles[c]}${q.found(c) ? icon(Check, 17) : ''}</button>`).join('')}</div>
   <small>${q.claimed ? 'Reward collected' : q.count === 3 ? 'All three treasures found!' : 'Tap the sparkling treasures on the map. You can search locked islands too.'}</small>
   <button class="cta">${q.claimed ? 'Keep exploring' : q.count === 3 ? 'Collect ' + bounty + ' coins' : 'Show me where'}</button>`,
    )
    document
      .querySelectorAll('[data-hint]')
      .forEach((b) => (b.onclick = () => visit(+b.dataset.hint)))
    $('dialog .cta').onclick = () => {
      modal.close()
      if (next != null) {
        visit(next)
        return
      }
      if (claim(player, id)) {
        save()
        chime(660, 880, 1047, 1318)
        $('#balance').textContent = player.coins
        updateHunt()
        burst(innerWidth * 0.5, innerHeight * 0.42, 42, true)
      }
    }
  }
  function updateHunt() {
    const q = quest(player, current)
    $('.quest-count').textContent = q.claimed
      ? 'Complete'
      : q.count === 3
        ? 'Claim coins'
        : q.count + ' / 3'
    $('.camp-trigger').classList.toggle('rewarded', q.claimed)
    $('.quest-log').classList.toggle('claimable', !q.claimed && q.count === 3)
  }
  function collect(b, c) {
    if (!discover(player, current, c)) return
    save()
    const { x, y, width, height } = b.getBoundingClientRect()
    burst(x + width / 2, y + height / 2, 24, true)
    chime(659, 880, 1175)
    b.remove()
    updateHunt()
    if (quest(player, current).count === 3) hunt()
  }
  function move(pt, immediate = false) {
    const hero = $('.roamer')
    hero.style.transition = immediate ? 'none' : ''
    hero.style.translate = pt[0] + 'px ' + pt[1] + 'px'
  }
  function visit(c) {
    modal.close()
    view.go(middle(c))
    if (accessible(done, baseFor(current, c), w)) choose(c)
    else {
      focus = c
      updateLabel(c)
      $('#start').innerHTML = icon(Compass, 24) + ' Find route'
      $('#start').onclick = () => landing(c, 0)
      $('#quest-preview').hidden = true
      move([islands[c][0] + 385, islands[c][1] + 378], true)
    }
  }
  function updateLabel(c) {
    const n = baseFor(current, c)
    $('.region').innerHTML =
      'Island ' +
      (c + 1) +
      '/' +
      titles.length +
      ' · ' +
      titles[c] +
      ' · ' +
      count(w, c) +
      '/' +
      w.pins.length +
      ' ' +
      (!accessible(done, n, w) ? icon(Lock, 14) : '') +
      icon(ChevronDown, 16)
    document
      .querySelectorAll('.town')
      .forEach((t, i) => t.classList.toggle('here', i === c))
  }
  function choose(c) {
    focus = c
    chapter = c
    const base = baseFor(current, c)
    player.mapBase = base
    player.routes ??= {}
    player.routes[current] = c
    save()
    const n = nextStage(done, base, player.lastStop, w)
    visitor = n ?? base + 5
    const sel = $('.current')
    if (sel) {
      sel.classList.remove('current')
      sel.classList.add('choice')
    }
    if (n != null) {
      const pin = $('[data-stage="' + n + '"]')
      pin.classList.remove('choice')
      pin.classList.add('current')
    }
    const target = points(c)[visitor - base]
    move([target[0] - 77, target[1] - 8], true)
    updateLabel(c)
    // Keep the story preview for hatchlings and guardian rescues.
    const quick =
      n != null &&
      done.size > 0 &&
      n !== baseFor(current, 0) &&
      n !== bossStage(w)
    const preview = $('#quest-preview')
    preview.hidden = !quick
    preview.onclick = quick ? () => play(n) : null
    $('#start').innerHTML =
      icon(quick ? Timer : n != null ? Play : MapIcon, 24) +
      (n != null
        ? quick
          ? n === base + 5
            ? 'Treasure · Timer'
            : 'Brush now · Timer'
          : n === bossStage(w)
            ? 'Rescue ' + companions[current]
            : 'Start brushing'
        : nextRegions(done, w, c).length
          ? 'Choose island'
          : 'Explore worlds')
    $('#start').onclick = () => {
      if (quick) quickBrush(n)
      else if (n != null) play(n)
      else if (nextRegions(done, w, c).length) regions()
      else atlas()
    }
  }
  function landing(c, i) {
    const base = baseFor(current, c),
      n = base + i
    if (accessible(done, n, w)) {
      if (c !== chapter || focus !== c) choose(c)
      const [x, y] = points(c)[i]
      move([x - 77, y - 8])
      play(n)
      return
    }
    const here = accessible(done, base, w)
    const goals = requiredStops(here ? n : base, w)
    const text = goals
      .map(
        (m) => trip(m, player).title + ' in ' + titles[trip(m, player).chapter],
      )
      .join(' or ')
    popup(
      here ? trip(n, player).title : titles[c],
      `<div class="prize">${i === 5 ? chestArt(current) : art('baby', current)}</div>
      <p>Finish ${text} to open ${here ? 'this stop' : 'this island’s quests'}.</p>
      <button class="cta">Show the way</button>`,
    )
    $('dialog .cta').onclick = () => {
      let t = goals.find((m) => accessible(done, m, w)) ?? goals[0]
      while (!accessible(done, t, w)) t = requiredStops(t, w)[0]
      visit(locationOf(t).chapter)
      $('[data-stage="' + t + '"]').focus({ preventScroll: true })
    }
  }
  function pins(w, c) {
    const base = baseFor(w.id, c)
    const coords = points(c)
    return w.pins
      .map((i) => {
        const [x, y] = coords[i]
        const n = base + i,
          cleared = done.has(n),
          open = accessible(done, n, w),
          boss = n === bossStage(w),
          title = boss ? guardianName(current) : trip(n, player).title
        const scene = boss
          ? `<img src="${creature(current, 3)}" alt="">`
          : i === 5
            ? chestArt(w.id, cleared)
            : i === 0
              ? c === 0
                ? current === 0
                  ? art('sky', 0)
                  : art('place', w.landmarks[0])
                : art('sky', 3)
              : i === 4
                ? art('camp', (c + 3) % 6)
                : current === 0
                  ? art('sky', (i + c) % 3)
                  : art('place', w.landmarks[(i + c) % 3])
        return `<button class="poi ${boss ? 'guardian-pin' : ''} stop${i} ${i === 5 ? 'treasure' : ''} ${cleared ? 'cleared' : open ? 'choice' : 'future'}" style="${xy([x, y])}" data-stage="${n}" data-stop="${i}" aria-label="${titles[c]} · ${title}, ${cleared ? 'replay' : open ? 'available' : 'locked'}">
     <span class="structure">${scene}</span><span class="seal">${cleared ? icon(Check, 22) : open ? icon(Flag, 20) : icon(Lock, 18)}</span>
     <span class="caption">${boss ? (cleared ? 'Guardian' : 'Rescue') : i === 5 ? (open && !cleared ? 'Treasure +10' : 'Treasure') : title.split(' · ')[0]}</span></button>`
      })
      .join('')
  }
  function draw(id) {
    const wholeMap = $('.map-port')?.classList.contains('chart')
    modal.close()
    stopClock?.()
    view?.close()
    if (current != null && id !== current)
      fx('travel', (id + worlds.length) % worlds.length)
    current = (id + worlds.length) % worlds.length
    w = maps[current]
    const geo = geography(w)
    const form = growth(w, done),
      pet = creature(current, form)
    ;({ islands, middle, points } = geo)
    const q = quest(player, current)
    titles = w.islands
    let c =
      player.routes?.[current] ??
      (locationOf(player.mapBase)?.id === current
        ? locationOf(player.mapBase).chapter
        : 0)
    if (
      !Number.isInteger(c) ||
      !titles[c] ||
      !accessible(done, baseFor(current, c), w)
    )
      c = 0
    document.body.style.setProperty(
      '--world',
      'url(' + new URL(w.background, document.baseURI).href + ')',
    )
    document.body.classList.add('in-world')
    document.body.dataset.world = current
    document.body.style.setProperty('--tone', tones[current])
    const landscape = islands
      .map(
        (point) =>
          `<img class="ground" style="${xy(point)}" src="${w.ground}" alt="">${current === 0 ? `<div class="waterfall" style="${xy([point[0] + 815, point[1] + 467])}" aria-hidden="true"><i></i><i></i><i></i></div>` : ''}`,
      )
      .join('')
    const towns = islands
      .map(([x, y], i) => {
        const n = baseFor(current, i),
          open = accessible(done, n, w)
        return `<div class="town" data-land="${i}">
       <button class="island-title ${open ? 'open' : ''}" style="${xy([x + 497, y + 518])}" data-visit="${i}">${open ? icon(Compass, 25) : icon(Lock, 20)} ${titles[i]} <small>${count(w, i)}/${w.pins.length}</small></button>
       ${pins(w, i)}
       <button class="camp-trigger" aria-label="${buildings[camp(i)]} · ${companions[current]}" style="${xy([x + 482, y + 309])}">${art('camp', camps[camp(i)])}<img src="${pet}" alt=""><b>${i ? '?' : '!'}</b></button>
       ${q.islands.includes(i) && !q.found(i) ? `<button class="relic" style="${xy([x + [690, 235, 764, 788, 195, 799, 620][i % 7], y + [406, 404, 398, 221, 211, 225, 405][i % 7]])}" aria-label="Find ${w.item} in ${titles[i]}">${art('drop', current)}</button>` : ''}
       </div>`
      })
      .join('')
    main.innerHTML = `<section class="realm">
      ${atmosphere(current)}
      <div class="map-port" tabindex="0" aria-label="Explore ${w.name}. Drag or use arrow keys to pan. Use plus or minus to zoom.">
        <div class="terrain">${landscape}${roads(done, w, geo)}${towns}
          <div class="roamer"><span class="traveller ${avatar.includes('finn') ? '' : 'buddy'}"><img src="${avatar}" alt="">${mask && avatar.includes('finn') ? '<img class="hero-mask" style="--eyes:' + mask.anchor * 100 + '%;width:' + 21.5 / mask.span + '%" src="' + wearSrc(mask) + '" alt="">' : ''}</span></div>
        </div>
      </div>
      ${sparks(17)}
      <div class="identity">
        <button class="round" aria-label="Previous world">${icon(ChevronLeft, 26)}</button>
        <div><h1><button class="atlas-link">${w.name} ${icon(ChevronDown, 22)}</button></h1>
        <button class="region"></button></div>
        <button class="round" aria-label="Next world">${icon(ChevronRight, 26)}</button>
      </div>
      <button class="quest-log"><img src="${pet}" alt=""><span>${companions[current]}’s quest<small>${art('drop', current)}<b class="quest-count"></b></small></span></button>
      <div class="tools">
        <button class="round" id="overview-map" aria-label="Whole map" title="Whole map">${icon(MapIcon, 24)}</button>
        <button class="round" id="locate" aria-label="Return to my character" title="Return to my character">${icon(LocateFixed, 24)}</button>
        <button class="round" id="zoomin" aria-label="Zoom in">${icon(Plus, 24)}</button>
        <button class="round" id="zoomout" aria-label="Zoom out">${icon(Minus, 24)}</button>
      </div>
      <div class="sailing">
        <button id="start" class="cta"></button>
        <button id="quest-preview" class="secondary" hidden>${icon(Video, 17)} Camera &amp; quest preview</button>
        <div class="links${player.snakeGifts ? ' with-snake' : ''}"><button class="link" id="show3d">${icon(Box, 19)}3D guide</button><a class="link purse" href="#shop">${art('drop', 10)}<span id="balance">${player.coins}</span> Shop</a>${player.snakeGifts ? `<button class="link" id="snake">${icon(Gift, 19)}Snake Clash</button>` : ''}<button class="link" id="help">${icon(CircleHelp, 19)}How to play</button></div>
      </div>
      <div class="map-hint"><span>${icon(Move, 16)} Drag to explore</span><span>${icon(Compass, 16)} Tap an island</span></div>
    </section>`
    stopClock = skyClock($('.realm'))
    const port = $('.map-port')
    focus = c
    view = viewport(port, middle(c), geo, (x, y, z, lo, hi) => {
      $('#zoomout').disabled = z <= lo + 0.001
      $('#zoomin').disabled = z >= hi - 0.001
      $('#overview-map').setAttribute('aria-pressed', String(z < 0.39))
    })
    choose(c)
    if (wholeMap) view.overview()
    updateHunt()
    $('.atlas-link').onclick = atlas
    $('.region').onclick = regions
    $('.quest-log').onclick = hunt
    $('#show3d').onclick = demo
    $('#help').onclick = help
    if ($('#snake')) $('#snake').onclick = snake
    $('#zoomin').onclick = () => view.zoom(1.32)
    $('#zoomout').onclick = () => view.zoom(1 / 1.32)
    $('#overview-map').onclick = () =>
      port.classList.contains('chart') ? visit(focus) : view.overview()
    $('#locate').onclick = () => visit(chapter)
    document.querySelectorAll('.identity .round').forEach(
      (b, i) =>
        (b.onclick = () => {
          chime(640)
          draw(current + (i ? 1 : -1))
        }),
    )
    port.onclick = (e) => {
      const { target } = e
      const town = target.closest('[data-land]')
      const [x, y] = view.point(e)
      const i = town
        ? Number(town.dataset.land)
        : islands.findIndex(
            ([a, b]) =>
              ((x - a - 500) / 476) ** 2 + ((y - b - 265) / 236) ** 2 <= 1,
          )
      if (i < 0) return
      if (port.classList.contains('chart') || target.closest('.island-title'))
        return visit(i)
      if (target.closest('.camp-trigger')) {
        move([islands[i][0] + 395, islands[i][1] + 331])
        meeting(i)
        return
      }
      const pickup = target.closest('.relic')
      if (pickup) {
        collect(pickup, i)
        return
      }
      const pin = target.closest('.poi')
      if (pin) {
        landing(i, Number(pin.dataset.stop))
        return
      }
      if (focus !== i) visit(i)
      move([x, y])
    }
    if (document.body.classList.contains('advanced')) {
      document.body.classList.remove('advanced')
      if (
        player.lastStop != null &&
        locationOf(player.lastStop)?.id === current &&
        locationOf(player.lastStop).chapter === c &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        const [x, y] = points(c)[player.lastStop % stops]
        $('.roamer').animate(
          [
            { translate: x - 77 + 'px ' + (y - 8) + 'px' },
            { translate: $('.roamer').style.translate },
          ],
          { duration: 820, easing: 'ease-in-out' },
        )
      }
    }
  }
  draw(locationOf(player.mapBase)?.id ?? 0)
  return () => {
    stopClock?.()
    view?.close()
  }
}
