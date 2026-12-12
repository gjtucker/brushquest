import '@fontsource/fredoka/latin-600.css'
import '@fontsource/nunito/latin-800.css'
import './style.css'
import './upgrade.css'
import './map.css'
import './live.css'
import '@fontsource/fredoka/latin-700.css'
import './polish.css'
import './play.css'
import './setup.css'
import { countdown } from './readiness.js'
import { soundtrack } from './sound.js'
import {
  art,
  companions,
  tones,
  buddy,
  hatch,
  fly,
  burst,
  bounce,
  sparks,
} from './magic.js'
import { mapScreen } from './map.js'
import {
  worlds,
  brushes,
  masks,
  gear,
  gearArt,
  trip,
  length,
  progressOf,
  prizeAt,
} from './journey.js'
import { collect, objectives } from './games.js'
import { guide } from './guide.js'
import { family, migrate, labels as zones } from './family.js'
import { matches, distinct } from './position.js'
import {
  createElement,
  Map as MapIcon,
  Volume2,
  VolumeX,
  Settings,
  Play,
  X,
  Video,
  Timer,
  Star,
  Pause,
  Check,
  Lock,
  Flame,
  Users,
  Camera,
  ChevronRight,
  Maximize,
  Minimize,
} from 'lucide'
import { camera } from './camera.js'

const $ = (s) => document.querySelector(s)
const icon = (name, size = 24) =>
  createElement(name, {
    class:
      name === Star
        ? 'lucide-star'
        : name === Flame
          ? 'lucide-flame'
          : name === Play
            ? 'lucide-play'
            : name === Pause
              ? 'lucide-pause'
              : '',
    width: size,
    height: size,
    'stroke-width': 2.5,
  }).outerHTML
const main = $('main'),
  modal = $('dialog')
const pages = [
  ['brush', 'Journey'],
  ['rewards', 'Gear'],
  ['progress', 'Progress'],
]
const key = 'brushquest-v1'
let data = { sound: true, voice: true, history: [] },
  saved = true
try {
  Object.assign(data, JSON.parse(localStorage.getItem(key)))
} catch {
  saved = false
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    saved = true
  } catch {
    saved = false
  }
}
migrate(data)
save()
const child = () => data.children[data.active]
const { picker, gate } = family(data, popup, save, route)
const levels = ['Pearl lagoon', 'Gem grotto', 'Star reef']
const limits = [0, 6, 18]
const level = () => child().level || 0
let disposeGuide
const music = soundtrack(data)
const { chime, speak } = music
function promptKey(zone, phase, step) {
  if (!phase) return 'zone' + zone
  if (phase === 1) return 'in' + (step % 3)
  return 'edge' + ([1, 4].includes(zone) ? 1 : step % 2 ? 2 : 0)
}
function updateSound() {
  $('#sound').innerHTML = icon(data.sound ? Volume2 : VolumeX)
  $('#sound').ariaLabel = data.sound ? 'Mute sound' : 'Enable sound'
}
updateSound()
$('#sound').onclick = () => {
  data.sound = !data.sound
  music.toggle()
  save()
  updateSound()
  chime(480, 700)
}
$('#settings').innerHTML = icon(Settings)
$('#settings').onclick = () => settings()
function popup(title, body, canClose = true) {
  modal.className = ''

  modal.innerHTML =
    (canClose
      ? '<button class="close round" aria-label="Close">' +
        icon(X, 20) +
        '</button>'
      : '') +
    '<h2 id="title">' +
    title +
    '</h2>' +
    body
  if (canClose) $('.close').onclick = () => modal.close()
  modal.oncancel = canClose ? null : (e) => e.preventDefault()
  modal.showModal()
}
function settings() {
  popup(
    'Settings',
    `
    <label>Spoken guidance<input type="checkbox" ${data.voice ? 'checked' : ''}></label>
    <button class="secondary" id="sample">${icon(Volume2, 18)} Hear the coach</button>
    <label>Adventure music<input id="music" type="checkbox" ${data.music !== false ? 'checked' : ''}></label>
    <h3>Privacy</h3><p>Video stays in this tab. A photo is saved only when you choose Download photo. Brushing history and rewards stay on this device.</p>
    <button class="secondary parents">${icon(Users, 19)} Parent dashboard</button>
    <button class="link" id="lab">Tracking lab</button>`,
  )
  $('#lab').onclick = async () => {
    music.hush()
    popup(
      'Tracking lab',
      '<div class="experiment">Loading the 3D simulator…</div>',
    )
    modal.className = 'lab'
    const target = $('.experiment')
    try {
      const { lab } = await import('./lab.js')
      if (modal.open && target.isConnected) lab(modal)
    } catch {
      target.textContent =
        'Tracking lab needs WebGL 2. Check hardware acceleration and try reloading.'
    }
  }
  const sample = $('#sample')
  sample.disabled = !data.voice || !data.sound
  sample.onclick = () => speak('sample')
  modal.addEventListener('close', music.hush, { once: true })
  $('dialog input').onchange = (e) => {
    sample.disabled = !e.target.checked || !data.sound
    music.hush()
    data.voice = e.target.checked
    save()
  }
  $('#music').onchange = (e) => {
    data.music = e.target.checked
    save()
  }
  $('.parents').onclick = gate
}
const star = icon(Star, 22)
const friends = [
  'Pip',
  'Inky',
  'Shelly',
  'Jelly',
  'Puff',
  'Splash',
  ...companions,
]
const costs = [1, 6, 12, 24, 42, 60]
const total = () => child().history.reduce((n, h) => n + h.stars, 0)
const friendPath = (i) =>
  i < 6 ? './friend' + i + '.webp' : './art/baby' + (i - 6) + '.webp'
const friendImg = (i) => `<img src="${friendPath(i)}" alt="${friends[i]}">`
const friendOpen = (i, count = total()) =>
  i < 6 ? count >= costs[i] : progressOf(child()) > (i - 6) * 4
function rewards(tab = 'brush') {
  const count = total(),
    n = progressOf(child())
  main.innerHTML = `<section class="page gear-page"><h1>My gear</h1>
    <div class="stats"><span>${icon(MapIcon)}${n} / ${length} stops</span><span>${star} ${count} stars</span></div>
    <div class="surfaces">${['Brushes', 'Masks', 'Friends'].map((t, i) => `<button aria-pressed="${i === ['brush', 'mask', 'friends'].indexOf(tab)}">${t}</button>`).join('')}</div>
    <div class="grid"></div><button class="secondary levels">Free play · ${levels[level()]}</button></section>`
  document
    .querySelectorAll('.surfaces button')
    .forEach(
      (el, i) => (el.onclick = () => rewards(['brush', 'mask', 'friends'][i])),
    )
  $('.levels').onclick = selectLevel
  if (tab === 'friends') {
    $('.grid').innerHTML = friends
      .map(
        (name, i) =>
          `<button class="card ${!friendOpen(i, count) ? 'locked' : ''}">${friendImg(i)}<strong>${name}</strong><small>${!friendOpen(i, count) ? icon(Lock, 15) + ' ' + (i < 6 ? costs[i] + ' stars' : worlds[i - 6].name) : child().costume === i ? 'Equipped' : 'Unlocked'}</small></button>`,
      )
      .join('')
    document.querySelectorAll('.card').forEach(
      (el, i) =>
        (el.onclick = () => {
          const unlocked = friendOpen(i, count),
            on = child().costume === i
          popup(
            friends[i],
            `<div class="prize ${unlocked ? '' : 'locked'}">${friendImg(i)}</div><p>${i >= 6 ? (unlocked ? 'Take ' + friends[i] + ' along on your next adventure!' : 'Finish the first stop in ' + worlds[i - 6].name + ' to hatch ' + friends[i] + '.') : unlocked ? ['Brush in little circles!', 'Remember the inside surfaces.', 'Brush twice every day!', 'Use gentle pressure.', 'Give your chewing surfaces a turn!', 'Spit out the toothpaste after brushing.'][i] : 'Earn ' + (costs[i] - count) + ' more stars to meet ' + friends[i] + '.'}</p>${unlocked ? '<button class="cta">' + (on ? 'Travel with Finn' : 'Equip friend') + '</button>' : '<a href="#brush" class="cta">My journey</a>'}`,
          )
          if (unlocked)
            $('dialog .cta').onclick = () => {
              chime(659, 880)
              child().costume = on ? -1 : i
              save()
              modal.close()
              rewards(tab)
            }
        }),
    )
    return
  }
  const items = tab === 'brush' ? brushes : [masks[9], ...masks.slice(0, 9)]
  const worn = gear(child(), tab)
  $('.grid').innerHTML = items
    .map(
      (
        it,
      ) => `<button class="card ${it === worn ? 'worn' : n < it.at ? 'locked' : ''}" aria-pressed="${it === worn}">
    ${gearArt(it)}<strong>${it.name}</strong><small>${n < it.at ? icon(Lock, 15) + ' Stop ' + it.at : it === worn ? icon(Check, 16) + 'Equipped' : 'Try on'}</small></button>`,
    )
    .join('')
  document.querySelectorAll('.card').forEach(
    (el, i) =>
      (el.onclick = () => {
        const it = items[i],
          open = n >= it.at,
          isBrush = tab === 'brush',
          active = it === worn
        const hint = open
          ? isBrush
            ? 'Use this toothbrush in the 3D guide and brushing games.'
            : 'Wear this mask in the camera and in your photos.'
          : 'Finish ' +
            trip(it.at - 1).title +
            ' in ' +
            trip(it.at - 1).world.name +
            ' to unlock this ' +
            tab +
            '.'
        popup(
          it.name,
          `<div class="gear-preview">${gearArt(it)}</div><p>${hint}</p>${open ? '<button class="cta">' + (active ? (isBrush ? 'Show in 3D' : 'Remove mask') : 'Equip ' + tab) + '</button>' : '<a class="cta" href="#brush">My journey</a>'}`,
        )
        if (open)
          $('dialog .cta').onclick = () => {
            if (active && isBrush) {
              demo()
              return
            }
            child()[tab] = active ? null : it.id
            save()
            chime(560, 850)
            modal.close()
            rewards(tab)
          }
      }),
  )
}
const dateKey = (d) => new Date(d).toDateString()
function progress() {
  const days = new Map()
  child().history.forEach((h) =>
    days.set(dateKey(h.date), (days.get(dateKey(h.date)) || 0) + 1),
  )
  const day = (offset) => {
    let d = new Date()
    d.setDate(d.getDate() - offset)
    return d
  }
  let streak = 0,
    start = days.has(dateKey(day(0))) ? 0 : 1
  while (days.has(dateKey(day(streak + start)))) streak++
  main.innerHTML = `<section class="page"><h1>My progress</h1><button class="secondary parents">Parent dashboard</button>
    <div class="stats"><span>${icon(Flame)}${streak} day streak</span><span>${star}${total()} stars</span></div>
    <article class="log"><h3>My journey</h3><p>${progressOf(child())} of ${length} stops complete</p><progress max="${length}" value="${progressOf(child())}"></progress><a href="#brush" class="secondary">${progressOf(child()) === length ? 'Revisit a world' : trip(progressOf(child())).title} ${icon(ChevronRight, 18)}</a></article>
    <article><h3>Last 7 days</h3><p>Brush twice a day to fill both bubbles.</p><div class="days">
    ${Array.from({ length: 7 }, (_, i) => {
      const d = day(6 - i),
        n = days.get(dateKey(d)) || 0
      return `<div>${i === 6 ? 'Today' : d.toLocaleDateString('en', { weekday: 'short' })}<b>${n ? icon(Check, 18) : ''}</b><b>${n > 1 ? icon(Check, 18) : ''}</b></div>`
    }).join('')}</div></article>
    <article><h3>Recent sessions</h3>${
      child().history.length
        ? child()
            .history.slice(-7)
            .reverse()
            .map(
              (h) =>
                `<div class="row">${icon(h.camera ? Video : Timer, 20)} ${new Date(h.date).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}<span>2 min · ${h.stars} ${star}</span></div>`,
            )
            .join('')
        : '<p>Finish your first brush to see it here!</p><a class="secondary" href="#brush">Let’s brush</a>'
    }</article></section>`
  $('.parents').onclick = gate
}
function selectLevel() {
  popup(
    'Pick a game',
    levels
      .map(
        (title, i) =>
          `<button class="secondary level" ${total() < limits[i] ? 'disabled' : ''}><b>${['🫧', '💎', '⭐'][i]}</b>${title}${total() < limits[i] ? ' · ' + limits[i] + ' ★' : level() === i ? ' ✓' : ''}</button><small>${objectives[i]}</small>`,
      )
      .join('') +
      '<p>Earn stars to unlock new challenges. Play a round to collect pearls, gems or stars.</p>',
  )
  document.querySelectorAll('.level').forEach(
    (btn, i) =>
      (btn.onclick = () => {
        child().level = i
        save()
        chooseMode(null)
      }),
  )
}
function demo() {
  popup(
    '3D brush guide',
    `<div class="model"></div><div class="demo-nav"><button aria-label="Previous zone">‹</button><strong></strong><button aria-label="Next zone">›</button></div><div class="surfaces">${['Outside', 'Inside', 'Edges'].map((s) => '<button>' + s + '</button>').join('')}</div><p id="hint"></p>
    <div class="spin-control"><label>Side<input aria-label="Turn the toothbrush" type="range" min="0" max="90" value="58">Base</label>
    <p>Point the dotted bottom of your handle toward the camera.</p></div>
    <button class="secondary inspect">See brush base</button>`,
  )
  modal.className = 'demo'
  let inspecting = false
  const spin = $('.spin-control input')
  $('.inspect').onclick = () => {
    inspecting = !inspecting
    modal.classList.toggle('inspecting', inspecting)
    $('#title').textContent = inspecting ? 'Find the dots' : '3D brush guide'
    $('.inspect').textContent = inspecting ? 'Back to guide' : 'See brush base'
  }
  let zone = 0,
    surface = 0
  function refresh() {
    $('.demo-nav strong').textContent = zones[zone]
    $('#hint').textContent = tips[surface]
    document.querySelectorAll('.surfaces button').forEach((b, i) => {
      b.setAttribute('aria-pressed', i === surface)
      b.onclick = () => {
        surface = i
        refresh()
      }
    })
  }
  $('.demo-nav button').onclick = () => {
    zone = (zone + 5) % 6
    refresh()
  }
  $('.demo-nav button:last-child').onclick = () => {
    zone = (zone + 1) % 6
    refresh()
  }
  refresh()
  $('.model').skin = gear(child(), 'brush')
  const stop = guide(
    $('.model'),
    () => ({
      zone,
      surface,
      time: performance.now() / 1000,
      score: 0.5,
      inspecting,
      turn: Number(spin.value),
    }),
    level(),
  )
  modal.addEventListener('close', stop, { once: true })
}
let mission
function home() {
  mapScreen({
    player: child(),
    icon,
    main,
    modal,
    popup,
    play: chooseMode,
    demo,
    chime,
    help() {
      const id = Number(document.body.dataset.world)
      popup(
        'How to play',
        `<ol class="tutorial">
          <li>${art('ui', 0)}<div><strong>Pick your island</strong>Visit one each time you brush, morning and night.</div></li>
          <li>${art('ui', 3)}<div><strong>Follow the brush</strong>Show the camera your brush’s colored dots or use the timer. Brush gently for two minutes.</div></li>
          <li><img src="./prop5.webp" alt=""><div><strong>Light up six stars</strong>Move for eight seconds in each zone or finish the zone with the timer.</div></li>
          <li>${art('baby', id)}<div><strong>Meet ${companions[id]}</strong>Finish the first island to earn a friend and a mask. Finish all four for a new brush!</div></li>
        </ol><button class="cta">Got it!</button>`,
      )
      $('dialog .cta').onclick = () => modal.close()
    },
  })
}
function chooseMode(stage) {
  mission = stage === null ? null : trip(stage)
  const game = mission?.game ?? level()
  const id = mission?.world.id ?? 5
  const replay = mission && mission.stage < progressOf(child())
  chime(490, 660)
  popup(
    mission?.title || levels[game],
    `<div class="postcard" style="--vista:url(${new URL(worlds[id].background, document.baseURI).href})">${art('baby', id)}${sparks(8)}</div>
    <div class="level-meta">${mission ? mission.world.name + ' · ' + (replay ? 'Replay' : 'Stop ' + (mission.stop + 1)) : 'Free play'} · 2 min</div>
    <p>${mission ? (mission.stop === 0 && !replay ? 'Help ' + companions[id] + ' hatch! ' : '') + (mission.finale ? 'Try all three challenges to open the treasure chest.' : ['Brush gently to gather ' + mission.world.item + '.', 'Brush all three surfaces for a bonus.', 'Keep brushing steadily to build a streak.'][game]) : objectives[game]}</p>
    <button class="cta">${icon(Video)}Use camera</button><button class="secondary">${icon(Timer)}Timer only</button>
    <small>Line up for a 3-second countdown. Video stays on your device.</small>`,
  )
  modal.className = 'launch'
  $('dialog .cta').onclick = () => {
    modal.close()
    setup()
  }
  $('dialog .secondary').onclick = () => {
    modal.close()
    begin(false)
  }
}
function route() {
  cleanup()
  document.body.classList.remove('in-world')
  mission = null
  document.body.classList.remove('show-finish')
  $('#player').title = 'Switch player · ' + child().name
  $('#player').innerHTML =
    child().history.length || data.children.length > 1
      ? '<img src="./friend' + (data.active % 6) + '.webp" alt="">'
      : icon(Users)
  $('#player').onclick = picker
  const page = pages.find((p) => '#' + p[0] === location.hash)?.[0] || 'brush'
  $('nav').innerHTML = pages
    .map(
      ([id, name], i) =>
        `<a href="#${id}" ${id === page ? 'aria-current="page"' : ''}>${art('ui', i)}${name}</a>`,
    )
    .join('')
  ;({ brush: home, rewards, progress })[page]()
  window.scrollTo(0, 0)
}

let cam,
  session,
  timer,
  lock,
  anchors = []
function cleanup() {
  music.stop()
  disposeGuide?.()
  disposeGuide = null
  anchors = []
  modal.close()
  document.body.classList.remove('playing')
  cam?.close()
  cam = null
  session = null
  clearInterval(timer)
  lock?.release()
  lock = null
}
async function wake() {
  try {
    const current = await navigator.wakeLock.request('screen')
    if (session) lock = current
    else current.release()
  } catch {}
}
function enter() {
  window.scrollTo(0, 0)
  document.body.classList.add('playing')
  main.innerHTML =
    '<button class="round exit" aria-label="Exit brushing">' +
    icon(X) +
    '</button>'
  $('.exit').onclick = () => (session ? pause() : route())
}
async function setup() {
  enter()
  main.insertAdjacentHTML(
    'beforeend',
    `<section class="setup">
    <h2>Ready to brush?</h2>
    <p id="instruction">Fit your face in the oval and show the dotted end.</p>
    <div class="pick-brush" hidden><button aria-pressed="true">Dotted brush</button><button aria-pressed="false">Any brush · timed</button></div>
    <div class="mirror"><video muted playsinline></video><b class="ring" hidden></b><div class="aim" aria-hidden="true"></div><div class="count" role="status" hidden></div></div>
    <div id="status">Waiting for camera permission…</div>
    <button class="cta" disabled>${icon(Play)}Start now</button>
    <button class="link">Use timer only</button>
    <small id="vision"></small><div id="ar" hidden><button id="calibrate" class="secondary">Calibrate positions</button><button class="secondary" id="dress">Headwear</button><button class="secondary" id="photo">${icon(Camera, 18)} Save photo</button></div>
    </section>`,
  )
  $('.setup .link').onclick = () => {
    cleanup()
    begin(false)
  }
  const current = (cam = camera($('.mirror')))
  try {
    await current.open()
    if (cam !== current) return
    $('#ar').hidden = false
    $('.pick-brush').hidden = false
    const openedAt = performance.now()
    let prompted = false
    function dress() {
      const mask = gear(child(), 'mask')
      cam.mask(mask ? './mask' + mask.id + '.webp' : '', mask?.id)
      cam.costume(
        child().costume === -1
          ? ''
          : child().costume == null
            ? './tooth.svg'
            : friendPath(child().costume),
      )
    }
    dress()
    $('#dress').onclick = () => {
      popup(
        'Headwear',
        '<p>Face the camera to wear a friend. Unlock more as you travel.</p><div class="closet"><button class="secondary">Off</button><button class="secondary"><img src="./tooth.svg" alt="Tooth"></button>' +
          friends
            .map(
              (name, i) =>
                `<button class="secondary" ${!friendOpen(i) ? 'disabled' : ''}>${friendImg(i)}${!friendOpen(i) ? icon(Lock, 15) : ''}</button>`,
            )
            .join('') +
          '</div>',
      )
      const maskOptions = masks.filter((m) => m.at <= progressOf(child()))
      modal.insertAdjacentHTML(
        'beforeend',
        '<h3>Masks</h3><div class="closet masks"><button class="secondary">Off</button>' +
          maskOptions
            .map((m) => '<button class="secondary">' + gearArt(m) + '</button>')
            .join('') +
          '</div>',
      )
      document.querySelectorAll('.masks button').forEach(
        (b, i) =>
          (b.onclick = () => {
            child().mask = maskOptions[i - 1]?.id ?? null
            dress()
            save()
            modal.close()
          }),
      )
      document.querySelectorAll('.closet:not(.masks) button').forEach(
        (b, i) =>
          (b.onclick = () => {
            child().costume = i === 0 ? -1 : i === 1 ? null : i - 2
            dress()
            save()
            modal.close()
          }),
      )
    }
    $('#photo').onclick = () => {
      popup(
        'Save a photo?',
        '<p>Ask a grown-up first. This downloads one camera image to this device. BrushQuest keeps no copy.</p><button class="cta">Download photo</button>',
      )
      $('dialog .cta').onclick = () => {
        cam.photo()
        modal.close()
      }
    }
    let calibrating = false,
      timed = false,
      auto = data.autoStart !== false,
      warning = ''
    const next = countdown()
    const count = $('.count')
    const aim = $('.aim')
    function reset() {
      next(performance.now(), false)
      count.hidden = true
      count.textContent = ''
    }
    document.querySelectorAll('.pick-brush button').forEach((button, i) => {
      button.onclick = () => {
        if (timed === !!i) return
        reset()
        music.hush()
        timed = !!i
        current.timed = timed
        anchors = []
        warning = ''
        calibrating = false
        $('#calibrate').hidden = timed
        $('#calibrate').textContent = 'Calibrate positions'
        $('#instruction').textContent = timed
          ? 'Center your face. Stars follow the timer.'
          : 'Fit your face in the oval and show the dotted end.'
        document
          .querySelectorAll('.pick-brush button')
          .forEach((b) => b.setAttribute('aria-pressed', b === button))
        update()
      }
    })
    $('#vision').innerHTML =
      '<button id="auto" aria-pressed="true">Auto-start on</button>'
    function showAuto() {
      $('#auto').setAttribute('aria-pressed', auto)
      $('#auto').textContent = auto ? 'Auto-start on' : 'Auto-start off'
    }
    showAuto()
    $('#auto').onclick = () => {
      auto = !auto
      data.autoStart = auto
      save()
      showAuto()
      reset()
      update()
    }
    $('#calibrate').onclick = () => {
      if (!calibrating) {
        anchors = []
        reset()
        calibrating = true
        update()
        $('#calibrate').textContent = 'Cancel calibration'
        return
      }
      anchors = []
      calibrating = false
      warning = ''
      $('#calibrate').textContent = 'Calibrate positions'
    }
    $('.setup .cta').onclick = () => {
      if (!calibrating) {
        if (anchors.length !== 3) anchors = []
        begin(!timed)
        return
      }
      if (!cam.offset) return
      if (!distinct(anchors, cam.offset)) {
        warning = 'Try a more distinct position.'
        return
      }
      anchors.push(cam.offset)
      warning = ''
      if (anchors.length === 3) {
        calibrating = false
        $('#calibrate').textContent = 'Recalibrate'
      }
    }
    function update() {
      if (cam !== current || session) return
      const faceHint = cam.framing
      aim.classList.toggle('aligned', !faceHint)
      $('#calibrate').disabled = $('#dress').disabled = cam.effects !== 'ready'
      if (calibrating && cam.effects === 'unavailable') {
        calibrating = false
        anchors = []
      }
      if (calibrating) {
        $('.setup .cta').disabled = !cam.offset
        $('.setup .cta').textContent =
          'Mark ' + ['left', 'front', 'right'][anchors.length]
        $('#status').textContent = !cam.offset
          ? 'Show your face and the dots, or cancel calibration.'
          : warning ||
            'Hold the brush on your ' +
              ['left teeth', 'front teeth', 'right teeth'][anchors.length]
        return
      }
      if (
        !prompted &&
        !timed &&
        !document.hidden &&
        !modal.open &&
        performance.now() - openedAt > 1300
      ) {
        prompted = true
        if (!cam.visible) speak('ready')
      }
      const available =
        timed || (anchors.length === 3 ? !!cam.offset : cam.visible)
      const n = next(
        performance.now(),
        auto && !document.hidden && !modal.open && available && cam.ready,
      )
      if (n === 0) {
        begin(!timed)
        return
      }
      if (n !== null && count.textContent !== String(n)) {
        music.hush()
        chime([0, 880, 740, 620][n])
        count.textContent = n
        bounce(count)
      }
      count.hidden = n === null
      if (count.hidden && count.textContent) count.textContent = ''
      setText('.setup .cta', 'Start now')
      $('.setup .cta').disabled = !available
      const hint =
        cam.effects === 'unavailable'
          ? 'Face guide unavailable · Start manually'
          : cam.effects === 'loading'
            ? 'Getting the face guide ready…'
            : faceHint ||
              (!available
                ? 'Show the dots on the bottom of your brush'
                : !auto
                  ? 'Ready when you are!'
                  : n
                    ? 'Get ready!'
                    : cam.ready
                      ? 'Hold steady…'
                      : 'Bring the brush near your mouth')
      setText('#status', hint)
    }
    update()
    timer = setInterval(update, 100)
  } catch (e) {
    if (current !== cam) return
    current.close()
    $('#ar').hidden = true
    $('.mirror').remove()
    $('#instruction').hidden = true
    $('#status').textContent =
      e.name === 'NotAllowedError'
        ? 'Allow camera access in your browser settings, then try again.'
        : 'Camera unavailable. Try a browser with camera access over HTTPS or use the timer.'
    $('.setup .cta').disabled = false
    $('.setup .cta').textContent = 'Try again'
    $('.setup .cta').onclick = () => {
      cleanup()
      setup()
    }
  }
}
const tips = [
  'Small circles outside',
  'Brush the inside',
  'Brush the biting edges',
]
function begin(tracking) {
  clearInterval(timer)
  const mirror = $('.mirror')
  mirror?.querySelector('.aim')?.remove()
  mirror?.querySelector('.count')?.remove()
  enter()
  session = {
    elapsed: 0,
    last: performance.now(),
    zone: -1,
    paused: false,
    tracking,
    mirroredTimer: !!mirror && !tracking,
    activity: Array(6).fill(0),
    motion: tracking ? Array(6).fill(0) : null,
    collected: 0,
    phase: -1,
    game: mission?.game ?? level(),
    world: mission?.world.id ?? 5,
    moving: false,
  }
  wake()
  main.insertAdjacentHTML(
    'beforeend',
    `<section class="game">
    <div class="readout"><span>${icon(Timer)}<span id="time">2:00</span></span><span id="mode">${tracking ? 'Camera' : 'Timer only'}</span><span>${star}<span id="points">0 / 6</span></span></div>
    <div class="segments">${'<div><b></b></div>'.repeat(6)}</div>
    <div class="target"><div class="teeth" aria-hidden="true">${[0, 1, 2, 5, 4, 3].map((z) => '<div data-zone="' + z + '"><i></i><i></i><i></i></div>').join('')}</div><h2 id="zone"></h2></div><p id="tip"></p>
    <div class="scene"><div class="model"></div></div>
    <div class="nursery">${buddy(session.world)}<div class="charges">${'<i></i>'.repeat(4)}</div></div>
    <div class="collect"><span></span><b>${mission ? art('drop', session.world) : ['🫧', '💎', '⭐'][level()]} <output>0 / 24</output></b></div>
    <div id="status"></div>
    <button class="secondary pause">${icon(Pause, 20)}Pause</button></section>`,
  )
  if (mirror) {
    // The video and tracking overlays share one cropped coordinate space.
    main.insertAdjacentHTML(
      'afterbegin',
      `
      <div class="live-view"></div>
      <button class="round framing"></button>`,
    )
    const frame = $('.live-view')
    frame.append(mirror)
    const framing = $('.framing')
    function setFit(fit) {
      frame.classList.toggle('fit', fit)
      framing.innerHTML = icon(fit ? Maximize : Minimize, 21)
      framing.title = framing.ariaLabel = fit
        ? 'Fill screen'
        : 'Show full camera frame'
    }
    setFit(false)
    framing.onclick = () => setFit(!frame.classList.contains('fit'))
  }
  $('.model').skin = gear(child(), 'brush')
  disposeGuide = guide(
    $('.model'),
    () =>
      session && {
        zone: session.zone,
        surface: session.phase,
        time:
          (session.elapsed +
            (session.paused
              ? 0
              : Math.min(110, performance.now() - session.last))) /
          1000,
        playing: true,
        active: session.moving,
        paused: session.paused,
        score: session.fraction,
      },
    session.game,
  )
  $('.pause').onclick = pause
  $('.game').style.setProperty('--tone', tones[session.world])
  chime(525, 700, 840)
  tick()
  timer = setInterval(tick, 100)
}
function pause() {
  const s = session
  if (!s || s.paused) return
  s.paused = true
  music.stop()
  popup(
    'Taking a break?',
    `<p>Your timer is paused.</p>
    <button class="cta">${icon(Play, 22)}Resume</button>
    ${cam ? '<button class="secondary" id="switch">Continue with timer only</button>' : ''}
    <button class="link">End without saving</button>`,
    false,
  )
  function resume() {
    modal.close()
    s.last = performance.now()
    s.paused = false
    speak(promptKey(s.zone, s.phase, Math.floor(s.elapsed / 20000)))
    if (!lock || lock.released) wake()
  }
  $('dialog .cta').onclick = resume
  $('dialog .link').onclick = route
  if (cam)
    $('#switch').onclick = () => {
      cam.close()
      cam = null
      s.tracking = false
      $('.live-view').remove()
      $('.framing').remove()
      $('#mode').textContent = 'Timer only'
      resume()
    }
}
function setText(selector, text) {
  const node = $(selector)
  if (node.textContent !== text) node.textContent = text
}
function tick() {
  const s = session
  if (!s || s.paused) return
  const now = performance.now(),
    dt = Math.min(500, now - s.last)
  s.last = now
  s.elapsed += dt
  music.score(s.elapsed, s.world)
  const step = Math.floor(s.elapsed / 20000),
    zone = mission?.order[step] ?? step,
    within = s.elapsed % 20000
  if (s.zone !== zone) {
    if (s.zone >= 0) {
      $('.segments').children[step - 1].firstChild.style.width = '100%'
      if (!s.tracking) s.activity[s.zone] = 20000
    }
    if (zone >= 6) {
      finish()
      return
    }
    if (step > 0) {
      $('.segments').children[step - 1].classList.toggle(
        'won',
        s.activity[s.zone] >= 8000,
      )
      if (!s.tracking)
        fly($('.model'), $('#points'), '<img src="./prop5.webp" alt="">')
    }
    s.zone = zone
    hatch(step)
    if (step) bounce($('.target'))
    $('#zone').textContent = zones[zone]
    document.querySelectorAll('[data-zone]').forEach((el) => {
      const index = Number(el.dataset.zone)
      el.classList.toggle('active', index === zone)
      el.classList.toggle('earned', s.activity[index] >= 8000)
    })
    if (mission?.finale) s.game = (step + mission.world.id) % 3
    if (step === 5) chime(523, 659, 784, 1047)
    else if (step > 0) chime(600, 820)
    speak('zone' + zone)
  }
  const left = Math.ceil((120000 - s.elapsed) / 1000)
  setText(
    '#time',
    Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'),
  )
  $('.segments').children[step].firstChild.style.width = within / 200 + '%'
  const tip = within < 8000 ? 0 : within < 15000 ? 1 : 2
  setText('#tip', tips[tip] + ' · ' + Math.ceil((20000 - within) / 1000) + 's')
  if (s.phase !== tip) {
    s.phase = tip
    if (tip > 0) speak(promptKey(zone, tip, step))
  }
  const aligned = !s.tracking || matches(cam.offset, anchors, zone)
  s.moving = !s.tracking || (cam.moving && aligned)
  if (s.tracking) $('.ring').classList.toggle('moving', cam.moving && aligned)
  if (s.tracking && cam.moving && aligned) {
    s.motion[zone] += dt
    s.activity[zone] += dt
    if (s.activity[zone] >= 8000 && s.activity[zone] - dt < 8000) {
      chime(720, 980)
      $('.teeth .active').classList.add('earned')
      fly($('.ring'), $('#points'), '<img src="./prop5.webp" alt="">')
      $('.segments').children[step].classList.add('won')
    }
  }
  const caught = collect(
    s,
    zone,
    tip,
    within,
    dt,
    !s.tracking || (cam.moving && aligned),
  )
  s.fraction = s.loot / 4
  if (caught) {
    chime([523, 659, 784, 880, 1047][s.loot])
    fly(
      (s.tracking && $('.ring')) || $('.model'),
      $('.incubator'),
      mission ? art('drop', s.world) : ['🫧', '💎', '⭐'][level()],
    )
    bounce($('.collect b'))
  }
  if (caught || within < 500) {
    $('.charges')
      .querySelectorAll('i')
      .forEach((el, i) => el.classList.toggle('lit', s.loot > i))
    $('.collect output').textContent = s.collected + ' / 24'
  }
  setText(
    '.collect span',
    mission?.finale
      ? ['Steady strokes', 'All surfaces', 'Keep a streak'][s.game]
      : mission?.title || levels[level()],
  )
  setText('#points', s.activity.filter((n) => n >= 8000).length + ' / 6')
  setText(
    '#status',
    !s.tracking
      ? cam
        ? 'Timed · Zone ' + (step + 1) + ' of 6'
        : `Zone ${step + 1} of 6 · ${['Help ' + companions[s.world] + ' hatch!', 'The egg is warming up!', 'A tiny crack!', 'Halfway there!', 'Almost ready!', companions[s.world] + ' hatched!'][step]}`
      : !cam.visible
        ? 'Show the colored dots to Finn'
        : !aligned
          ? cam.hasFace
            ? 'Try the ' + zones[zone].toLowerCase()
            : 'Keep your face in view'
          : !cam.moving
            ? 'Brush in gentle circles'
            : s.activity[zone] >= 8000
              ? 'Star earned! Keep going!'
              : 'Great moves! ' +
                Math.ceil((8000 - s.activity[zone]) / 1000) +
                's to a star',
  )
}
function finish() {
  const world = session.world
  const stars = session.activity.filter((n) => n >= 8000).length
  const old = total(),
    collected = session.collected
  const before = progressOf(child())
  child().history.push({
    date: Date.now(),
    stars,
    camera: !!session.motion,
    mirroredTimer: session.mirroredTimer,
    motion: session.motion,
    mixed: session.motion && !session.tracking,
    calibrated: anchors.length === 3,
    level: session.game,
    collected,
    stage: mission?.stage ?? null,
  })
  const n = progressOf(child()),
    advanced = n > before
  const reward = advanced && prizeAt(n)
  const first = advanced && n % 4 === 1
  const prizes = costs.flatMap((v, i) => (old < v && total() >= v ? [i] : []))
  save()
  cleanup()
  chime(523, 659, 784, 1046)
  const complete = advanced && n % 4 === 0
  const message = complete
    ? n === length
      ? 'All worlds complete!'
      : worlds[n / 4].name + ' unlocked!'
    : advanced
      ? 'Next stop · ' + trip(n).title
      : 'See you next brush!'
  document.body.classList.add('show-finish')
  window.scrollTo(0, 0)
  main.innerHTML = `<section class="page finish">
   ${sparks(18)}
   <h1>${complete ? 'World complete!' : 'Well done!'}</h1>
   <div class="stars">${Array.from({ length: 6 }, (_, i) => `<img style="--i:${i}" class="${i < stars ? 'earned' : ''}" src="./prop5.webp" alt="">`).join('')}</div>
   <p>2 minutes · ${stars} of 6 stars · ${collected} ${mission?.world.item || ['pearls', 'gems', 'stars'][level()]}</p>
   <div class="showcase">
    <div class="rays"></div>
    ${reward ? '<img src="./art/sky4.webp" class="open-chest" alt=""><div class="loot">' + gearArt(reward) + '</div>' : art('baby', world)}
   </div>
   ${reward ? '<button class="secondary equip">Equip ' + reward.name + ' ' + reward.type + '</button>' : ''}
   ${first || prizes.length ? '<div class="new-pals">' + (first ? art('baby', world) : '') + prizes.map(friendImg).join('') + '<strong>' + [...(first ? [companions[world]] : []), ...prizes.map((i) => friends[i])].join(' · ') + ' joined you!</strong></div>' : ''}
   <h3>${message}</h3>${saved ? '' : '<p>Device storage unavailable. Progress is temporary.</p>'}
   <button class="cta">Back to path ${icon(ChevronRight)}</button><a class="link" href="#rewards">My gear</a></section>`
  burst(innerWidth / 2, innerHeight * 0.4, 54, true)
  speak(complete ? 'win' : 'done')
  if (reward)
    $('.equip').onclick = () => {
      child()[reward.type] = reward.id
      save()
      chime(730, 990)
      $('.equip').textContent = 'Equipped ✓'
      $('.equip').disabled = true
      bounce($('.showcase'))
      burst(innerWidth / 2, innerHeight * 0.4, 18)
    }
  $('.finish .cta').onclick = () => {
    if (advanced) document.body.classList.add('advanced')
    route()
  }
  if (location.hash === '#rewards') {
    $('.finish a').onclick = route
    $('.finish .cta').onclick = () => {
      location.hash = '#brush'
    }
  }
  const currentPage = $('nav a[aria-current]')
  if (currentPage.hash === location.hash) currentPage.onclick = route
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('pagehide', cleanup)
window.addEventListener('pageshow', (e) => {
  if (e.persisted) route()
})
window.addEventListener('hashchange', route)
route()
