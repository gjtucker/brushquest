import { pageZoom } from './page-zoom.js'
import {
  adventure,
  awardQuest,
  companionText,
  creature,
  forms,
  growth,
  spell,
  updateQuest,
  guardianName,
} from './legends.js'
import { unpack, starsOf } from './passport.js'
import { connect, earn, link } from './snake.js'
import { trainer } from './calibration.js'
import {
  award,
  achievements,
  clock,
  duration,
  daysFor,
  dayKey,
  streak,
} from './habits.js'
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
import './adventure.css'
import './scan.css'
import './explore.css'
import './legends.css'
import { reveal } from './treasure.js'
import { photoBooth } from './photo.js'
import { countdown } from './readiness.js'
import { soundtrack } from './sound.js'
import {
  art,
  chestArt,
  chestColors,
  companions,
  tones,
  buddy,
  hatch,
  fly,
  burst,
  bounce,
  sparks,
  center,
} from './magic.js'
import { mapScreen } from './map.js'
import {
  worlds,
  brushes,
  masks,
  worldGear,
  gear,
  gearArt,
  dragonBrush,
  crystalTeeth,
  trip,
  journeyLength,
  worldFor,
  worldProgress,
  nextWorld,
  progressOf,
  treasure,
  completed,
  chapters,
  baseFor,
  locationOf,
  nextStage,
  nextRegions,
  accessible,
  owns,
  buy,
} from './journey.js'
import { collect, most, perZone, starsFor } from './games.js'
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
  Gift,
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
  ['shop', 'Shop'],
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
const zoom = pageZoom(data)
save()
const child = () => data.children[data.active]
const { picker, gate } = family(data, popup, save, route, offerSave, (p, on) => {
  // Reading the localStorage name itself throws when storage is blocked.
  try {
    connect(localStorage, p, on)
  } catch {}
})
// Free play borrows the reef.
const freeWorld = 5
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
    ${zoom.installed() ? `<label>Allow page zoom<input type="checkbox" id="allow-page-zoom" ${data.allowPageZoom ? 'checked' : ''}></label>` : ''}
    <h3>Privacy</h3><p>Video stays in this tab. My brush saves colors, widths and optional grip angles on this device. A photo is saved only when you choose Download photo. Brushing history and rewards stay on this device.</p>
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
  const pageZoomToggle = $('#allow-page-zoom')
  if (pageZoomToggle) pageZoomToggle.onchange = (event) => {
    data.allowPageZoom = event.target.checked
    zoom.apply()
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
const total = () => starsOf(child())
function form(id) {
  return growth(worldFor(id, child()), completed(child()))
}
const friendPath = (i) =>
  i < 6 ? './friend' + i + '.webp' : creature(i - 6, form(i - 6))
const wallet = () =>
  `<span class="wallet">${art('drop', 10)} ${child().coins} coins</span>`
function shop() {
  const p = child()
  const homeId = locationOf(p.mapBase)?.id ?? 0
  main.innerHTML = `<section class="page shop"><h1>Treasure shop</h1>
 ${wallet()}<p>Earn coins by brushing. Pick a world to see its gear.</p>
 <select aria-label="Shop world">${worlds.map((w) => `<option value="${w.id}" ${w.id === homeId ? 'selected' : ''}>${w.name}</option>`).join('')}</select>
 <div class="stock"></div>
 <a class="secondary" href="#rewards">My gear ${icon(ChevronRight, 18)}</a></section>`
  const select = $('.shop select')
  function render() {
    const w = worlds[+select.value]
    const items = [dragonBrush, crystalTeeth, ...worldGear(w.id), brushes[w.brush]]
    $('.shop .wallet').outerHTML = wallet()
    $('.stock').innerHTML =
      `<h2>Fantasy gear</h2><div class="stock-grid fantasy-stock">${items.slice(0, 2).map(card).join('')}</div><div class="shelf-head" style="background-image:linear-gradient(transparent,#081b59ab),url(${w.background})">${art('baby', w.id)}<h2>${w.name}</h2></div><div class="stock-grid">${items.slice(2).map(card).join('')}</div>`
    document
      .querySelectorAll('.stock .card')
      .forEach((b, i) => (b.onclick = () => itemDialog(items[i], render)))
  }
  function card(it) {
    return `<button class="card">${gearArt(it)}<strong>${it.name}</strong><small>${owns(p, it) ? (p[it.type] === it.id ? 'Equipped' : 'Owned') : art('drop', 10) + it.price}</small></button>`
  }
  select.onchange = render
  render()
}
function fittingRoom(it) {
  const preview = $('.gear-preview')
  preview.className = 'mirror fitting'
  preview.innerHTML =
    '<video muted playsinline></video><b class="ring" hidden></b>'
  const label = $('.try-camera')
  label.disabled = true
  label.textContent = 'Starting camera…'
  const mirror = camera(preview)
  mirror.timed = true
  if (it.type === 'teeth') mirror.grin(it.art)
  else mirror.wear(it)
  let timer
  function close() {
    clearInterval(timer)
    mirror.close()
    window.removeEventListener('pagehide', close)
  }
  modal.addEventListener('close', close, { once: true })
  window.addEventListener('pagehide', close, { once: true })
  mirror
    .open()
    .then(() => {
      if (!preview.isConnected || !modal.open) return
      const update = () => {
        label.textContent =
          mirror.effects === 'loading'
            ? 'Getting ready…'
            : mirror.effects === 'unavailable'
              ? 'Face tracking unavailable'
              : mirror.hasFace
                ? 'Ready!'
                : 'Center your face'
      }
      update()
      timer = setInterval(update, 250)
    })
    .catch(() => {
      close()
      label.textContent = 'Camera unavailable'
      preview.className = 'gear-preview'
      preview.innerHTML = gearArt(it)
    })
}
function itemDialog(it, refresh) {
  const p = child(),
    owned = owns(p, it),
    worn = p[it.type] === it.id || gear(p, it.type) === it
  const label = it.type === 'brush' ? 'brush' : it.type === 'teeth' ? 'teeth' : 'gear'
  const hint = it.type === 'teeth'
    ? 'Give the 3D guide crystal teeth. Optionally show a tiny grin beside your face in camera mode.'
    : it.dragon
      ? 'Send sparks at slimes as you brush. No tapping or aiming.'
      : owned
        ? label === 'brush'
          ? 'Use this brush in your 3D guide.'
          : 'Wear it in the camera and your victory photos.'
        : `${worlds[it.world].name} · ${it.price} coins`
  popup(
    it.name,
    `<div class="gear-preview">${gearArt(it)}</div>${it.type !== 'brush' ? '<button class="secondary try-camera">Try on with camera</button>' : ''}${it.type === 'teeth' && owned ? `<label class="crystal-ar">Show crystal grin while brushing <input id="grin-toggle" type="checkbox" ${p.crystalAR ? 'checked' : ''}></label>` : ''}<p>${it.kind ? it.kind + ' · ' : ''}${hint}</p>
 ${!owned ? wallet() : ''}
 ${
   !owned && p.coins < it.price
     ? `<p>${it.price - p.coins} more coins to go!</p><a class="cta" href="#brush">My journey</a>`
     : `<button class="cta">${owned ? (worn ? (label === 'brush' ? 'Show in 3D' : 'Take off') : 'Equip ' + label) : 'Buy & equip'}</button>`
 }`,
  )
  if (it.type !== 'brush') $('.try-camera').onclick = () => fittingRoom(it)
  if ($('#grin-toggle')) $('#grin-toggle').onchange = (event) => {
    p.crystalAR = event.target.checked
    save()
  }
  const ok = $('dialog button.cta')
  if (!ok) return
  ok.onclick = () => {
    if (!owned && !buy(p, it)) return
    if (!owned) award(p)
    if (owned && worn && label === 'brush') {
      demo()
      return
    }
    p[it.type] = worn ? null : it.id
    save()
    chime(659, 880, 1047)
    modal.close()
    refresh()
  }
}
const friendImg = (i) => `<img src="${friendPath(i)}" alt="${friends[i]}">`
const friendOpen = (i, count = total()) =>
  i < 6 ? count >= costs[i] : completed(child()).has(baseFor(i - 6, 0))
function rewards(tab = 'brush', collection = 'mine') {
  const count = total()
  main.innerHTML = `<section class="page gear-page"><h1>My gear</h1>
    <a href="#shop" class="wallet-link">${wallet()} Shop ${icon(ChevronRight, 17)}</a>
    <div class="surfaces">${['Brushes', 'AR gear', 'Friends', 'Teeth'].map((t, i) => `<button aria-pressed="${i === ['brush', 'mask', 'friends', 'teeth'].indexOf(tab)}">${t}</button>`).join('')}</div>
    <div class="grid"></div><button class="secondary levels">Free play</button></section>`
  document
    .querySelectorAll('.surfaces button')
    .forEach(
      (el, i) => (el.onclick = () => rewards(['brush', 'mask', 'friends', 'teeth'][i])),
    )
  $('.levels').onclick = () => chooseMode(null)
  if (tab === 'friends') {
    $('.grid').innerHTML = friends
      .map(
        (name, i) =>
          `<button class="card ${!friendOpen(i, count) ? 'locked' : ''}">${friendImg(i)}<strong>${name}</strong><small>${!friendOpen(i, count) ? icon(Lock, 15) + ' ' + (i < 6 ? costs[i] + ' stars' : worlds[i - 6].name) : child().costume === i ? 'Equipped' : i >= 6 ? forms[form(i - 6)] : 'Unlocked'}</small></button>`,
      )
      .join('')
    document.querySelectorAll('.card').forEach(
      (el, i) =>
        (el.onclick = () => {
          const unlocked = friendOpen(i, count),
            on = child().costume === i
          popup(
            friends[i] + (i >= 6 ? ' · ' + forms[form(i - 6)] : ''),
            `<div class="prize ${unlocked ? '' : 'locked'}">${friendImg(i)}</div><p>${i >= 6 ? companionText(worldFor(i - 6, child()), completed(child())) : unlocked ? ['Brush in little circles!', 'Remember the inside surfaces.', 'Brush twice every day!', 'Use gentle pressure.', 'Give your chewing surfaces a turn!', 'Spit out the toothpaste after brushing.'][i] : 'Earn ' + (costs[i] - count) + ' more stars to meet ' + friends[i] + '.'}</p>${unlocked ? '<button class="cta">' + (on ? 'Travel with Finn' : 'Equip friend') + '</button>' : '<a href="#brush" class="cta">My journey</a>'}`,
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
  const p = child()
  const worn = gear(p, tab)
  if (tab === 'mask') {
    const mine = masks.filter((it) => owns(p, it))
    $('.grid').insertAdjacentHTML(
      'beforebegin',
      `<select aria-label="Gear collection"><option value="mine">My collection · ${mine.length}</option>${worlds.map((w) => `<option value="${w.id}">${w.name} · ${mine.filter((it) => it.world === w.id).length}/10</option>`).join('')}</select>`,
    )
    const select = $('.gear-page select')
    select.value = collection
    select.onchange = () =>
      cards(select.value === 'mine' ? mine : worldGear(+select.value))
    select.onchange()
    return
  }
  cards(tab === 'teeth' ? [crystalTeeth] : [...brushes])
  function cards(items) {
    items.sort(
      (a, b) =>
        Number(b === worn) - Number(a === worn) ||
        Number(owns(p, b)) - Number(owns(p, a)),
    )
    $('.grid').innerHTML = items
      .map(
        (
          it,
        ) => `<button class="card ${it === worn ? 'worn' : owns(p, it) ? '' : 'unowned'}" aria-pressed="${it === worn}">
   ${gearArt(it)}<strong>${it.name}</strong><small>${it === worn ? icon(Check, 16) + 'Equipped' : owns(p, it) ? 'Try on' : art('drop', 10) + it.price}</small></button>`,
      )
      .join('')
    document
      .querySelectorAll('.card')
      .forEach(
        (button, i) =>
          (button.onclick = () =>
            itemDialog(items[i], () =>
              rewards(tab, $('.gear-page select')?.value),
            )),
      )
  }
}
function progress() {
  const p = child(),
    days = daysFor(p),
    badges = achievements(p),
    length = journeyLength(p),
    n = progressOf(p)
  const done = completed(p)
  const rescued = worlds.filter((w) => growth(worldFor(w.id, p), done) === 3)
  const day = (offset) => {
    const d = new Date()
    d.setDate(d.getDate() - offset)
    return d
  }
  main.innerHTML = `<section class="page"><h1>My progress</h1><button class="secondary parents">Parent dashboard</button>
    <div class="stats"><span>${icon(Flame)}${streak(p)} day streak</span><span>${star}${total()} stars</span></div>
    <article><h3>Last 7 days</h3><p>Brush twice a day to fill both bubbles.</p><div class="days">
    ${Array.from({ length: 7 }, (_, i) => {
      const d = day(6 - i),
        count = days.get(dayKey(d)) || 0
      return `<div>${i === 6 ? 'Today' : d.toLocaleDateString('en', { weekday: 'short' })}<b>${count ? icon(Check, 18) : ''}</b><b>${count > 1 ? icon(Check, 18) : ''}</b></div>`
    }).join('')}</div></article>
    <article class="log"><h3>My journey</h3><p>${n} of ${length} stops complete</p><progress max="${length}" value="${n}"></progress><a href="#brush" class="secondary">Explore the map ${icon(ChevronRight, 18)}</a></article>
    <article class="hall"><h3>Guardians · ${rescued.length}/${worlds.length}</h3><p>Break the spell at the last island’s chest in each world.</p>
    <div>${worlds.map((w) => `<button data-guardian="${w.id}" class="${rescued.includes(w) ? 'saved' : ''}" aria-label="${guardianName(w.id)} · ${w.name}"><img loading="lazy" src="${creature(w.id, 3)}" alt=""></button>`).join('')}</div></article>
    <article class="badges"><h3>Achievements · ${badges.filter((a) => a.earned).length}/${badges.length}</h3>
    ${badges.map((a, i) => `<div class="badge ${a.earned ? 'earned' : ''}" ${i >= 5 ? 'hidden' : ''}>${art('drop', a.id)}<div><strong>${a.name}</strong><small>${a.detail}</small></div>${a.earned ? icon(Check, 22) : '<span>' + a.value + '/' + a.goal + '</span>'}</div>`).join('')}
    <button class="link" id="more">Show all achievements</button></article>
    <article><h3>Recent sessions</h3>${
      child().history.length
        ? child()
            .history.slice(-7)
            .reverse()
            .map(
              (h) =>
                `<div class="row">${icon(h.camera ? Video : Timer, 20)} ${new Date(h.date).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}<span>${clock(6 * duration(h))} · ${h.stars} ${star}</span></div>`,
            )
            .join('')
        : '<p>Finish your first brush to see it here!</p><a class="secondary" href="#brush">Let’s brush</a>'
    }</article></section>`
  document.querySelectorAll('[data-guardian]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = Number(b.dataset.guardian),
          w = worldFor(id, p)
        popup(
          guardianName(id),
          `<div class="prize"><img src="${creature(id, 3)}" alt=""></div><p>${w.name} · ${w.islands.at(-1)}</p><p>${companionText(w, done)}</p>
      <button class="cta">${growth(w, done) === 3 ? 'Equip guardian' : 'Visit ' + w.name}</button>`,
        )
        $('dialog .cta').onclick = () => {
          if (growth(w, done) === 3) p.costume = id + 6
          p.mapBase = baseFor(id, p.routes?.[id] ?? 0)
          save()
          location.hash = '#brush'
        }
      }),
  )
  $('#more').onclick = () => {
    document.querySelectorAll('.badge').forEach((b) => (b.hidden = false))
    $('#more').remove()
  }
  $('.parents').onclick = gate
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
    document.querySelectorAll('dialog .surfaces button').forEach((b, i) => {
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
  $('.model').teeth = gear(child(), 'teeth')
  const stop = guide($('.model'), () => ({
    zone,
    surface,
    time: performance.now() / 1000,
    score: 0.5,
    inspecting,
    turn: Number(spin.value),
  }))
  modal.addEventListener('close', stop, { once: true })
}
let mission, disposeMap
function home() {
  disposeMap = mapScreen({
    player: child(),
    save,
    icon,
    main,
    modal,
    popup,
    play: chooseMode,
    quickBrush: (stage) => {
      prepareQuest(stage)
      begin(false)
    },
    fx: music.fx,
    snake: openSnake,
    demo,
    chime,
    help: function help() {
      const id = Number(document.body.dataset.world)
      popup(
        'How to play',
        `<ol class="tutorial">
          <li>${art('ui', 0)}<div><strong>Explore the islands</strong>Drag to look around. Tap the ground to travel. Tap a landmark for a brushing quest.</div></li>
          <li>${art('ui', 3)}<div><strong>Follow the brush</strong>Choose Dotted brush, scan an ordinary brush with My brush, or use Timed. Brush gently for ${clock(6 * duration(child()))}.</div></li>
          <li>${chestArt(id)}<div><strong>Collect treasure</strong>Brush to collect up to ${most} ${worlds[id].item}. Then pick a chest!</div></li>
          <li><img src="${creature(id, 3)}" alt=""><div><strong>Free the guardian</strong>Clear three different stops to grow wings. Find the guardian at the last island’s chest and brush all six zones to break the spell!</div></li>
    <li>${art('baby', id)}<div><strong>Meet ${companions[id]}</strong>Find three sparkling treasures around the world. Visit your friend for the reward!</div></li>
        </ol><button class="secondary" id="watch-demo">${icon(Play, 18)} Watch 30-second demo</button>
        <button class="cta">Got it!</button>`,
      )
      $('dialog .cta').onclick = () => modal.close()
      $('#watch-demo').onclick = () => {
        popup(
          'Brushing with dots',
          `<video controls playsinline aria-label="BrushQuest gameplay with a simulated camera" src="./demo.mp4">
             <track kind="captions" srclang="en" label="English" src="./demo.vtt">
           </video>
           <button class="secondary">Back to instructions</button>`,
        )
        modal.classList.add('gameplay-demo')
        const video = $('dialog video')
        video.muted = !data.sound
        video.textTracks[0].mode = video.muted ? 'showing' : 'hidden'
        const stop = () => {
          video.pause()
          video.removeAttribute('src')
          video.load()
          video.remove()
          modal.removeEventListener('close', stop)
        }
        modal.addEventListener('close', stop)
        $('dialog .secondary').onclick = () => {
          stop()
          help()
          $('#watch-demo').focus()
        }
        // Native controls stay available if the browser requires another tap.
        video.play().catch(() => {})
      }
    },
  })
}
function prepareQuest(stage) {
  mission = stage === null ? null : trip(stage, child())
  if (mission) mission.task = adventure(mission, child())
}
function chooseMode(stage) {
  prepareQuest(stage)
  const id = mission?.world.id ?? freeWorld
  const replay = mission && completed(child()).has(mission.stage)
  const fresh = mission && !mission.chapter && !mission.stop && !replay
  const task = mission?.task
  const boss = task?.boss
  const cache = task?.cache
  const intro = fresh || boss || cache
  const picture = boss
    ? spell(id)
    : cache
      ? chestArt(id)
      : `<img alt="${companions[id]}" src="${creature(id, form(id))}">`
  music.fx(boss ? 'summon' : 'open', id)
  if (intro && !(cache && replay))
    speak(boss ? 'rescue' : cache ? 'treasure' : 'story' + id)
  popup(
    boss ? 'Rescue ' + companions[id] : mission?.title || 'Free play',
    `<div class="postcard" style="--tone:${tones[id]};--vista:url(${new URL(worlds[id].background, document.baseURI).href})"><div class="vista"></div>${picture}${sparks(12)}${intro ? `<b>${boss ? 'Guardian quest' : cache ? (replay ? 'Treasure replay' : '+10 bonus coins') : worlds[id].name}</b>` : ''}</div>
    <div class="level-meta">${mission ? mission.world.name + ' · ' + (replay ? 'Replay' : 'Ch. ' + (mission.chapter + 1)) : 'Free play'} · ${clock(6 * duration(child()))}</div>
    <p>${task ? `<strong>${fresh ? 'Hatch ' + companions[id] : task.title}</strong> ${task.story} ${!replay ? (boss ? 'Earn 10 bonus coins!' : cache ? 'Collect 40 ' + worlds[id].item + ' for 3 more coins!' : '+3 bonus coins') : ''}` : 'Collect up to ' + most + ' ' + worlds[id].item + ', then pick a treasure chest.'}</p>
    <button class="cta">${icon(Video)}Use camera</button><button class="secondary">${icon(Timer)}Timer only</button>
    <small>For an ordinary toothbrush, choose My brush in camera setup. Video stays on your device.</small>`,
  )
  modal.className =
    'launch' + (intro ? ' cinematic' : '') + (boss ? ' challenge' : '')
  modal.oncancel = () => music.hush()
  $('dialog .close').onclick = () => {
    music.hush()
    modal.close()
  }
  $('dialog .cta').onclick = () => {
    music.hush()
    modal.close()
    setup()
  }
  $('dialog .secondary').onclick = () => {
    modal.close()
    begin(false)
  }
}
function offerSave(code, fromParent = false) {
  let p
  try {
    p = unpack(code)
  } catch {
    popup(
      'Cannot open progress',
      '<p>This link is incomplete or uses a different version. Please copy it again. Your players are unchanged.</p>',
    )
    return
  }
  popup(
    'Add a player?',
    `<p>${progressOf(p)} quests · ${p.coins} coins · ${starsOf(p)} stars</p>
   <small>Make a separate copy of this adventure. Your current players will stay here. Brushing logs and streaks start fresh.</small>
   <button class="cta">${fromParent ? 'Add player' : 'Continue as a parent'}</button><button class="link">Cancel</button>`,
  )
  $('dialog .link').onclick = () => modal.close()
  function addPlayer() {
    const previous = data.active
    p.name = 'Player ' + (data.children.length + 1)
    p.started = Date.now()
    data.active = data.children.length
    data.children.push(p)
    save()
    if (!saved) {
      data.children.pop()
      data.active = previous
      popup(
        'Could not save',
        '<p>Check device storage and reopen the link to try again.</p>',
      )
      return
    }
    history.replaceState(null, '', location.pathname + '#brush')
    route()
  }
  $('dialog .cta').onclick = () => (fromParent ? addPlayer() : gate(addPlayer))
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
  const incoming = location.hash.startsWith('#save=')
    ? location.hash.slice(6)
    : null
  if (incoming !== null)
    history.replaceState(null, '', location.pathname + '#brush')
  const page = pages.find((p) => '#' + p[0] === location.hash)?.[0] || 'brush'
  $('nav').innerHTML = pages
    .map(
      ([id, name], i) =>
        `<a href="#${id}" ${id === page ? 'aria-current="page"' : ''}>${id === 'shop' ? art('drop', 10) : art('ui', id === 'progress' ? 2 : i)}${name}</a>`,
    )
    .join('')
  ;({ brush: home, rewards, shop, progress })[page]()
  if (incoming !== null) offerSave(incoming)
  window.scrollTo(0, 0)
}

let cam,
  session,
  timer,
  lock,
  anchors = []
function cleanup() {
  disposeMap?.()
  disposeMap = null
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
  disposeMap?.()
  disposeMap = null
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
    <div class="pick-brush" hidden><button aria-pressed="true">Dotted brush</button><button aria-pressed="false" id="plain">My brush</button><button aria-pressed="false">Timed</button></div>
    <div class="mirror"><video muted playsinline></video><b class="ring" hidden></b><div class="aim" aria-hidden="true"></div><div class="count" role="status" hidden></div></div>
    <div id="status">Waiting for camera permission…</div>
    <button class="cta" disabled>${icon(Play)}Start now</button>
    <button class="link">Use timer only</button>
    <small id="vision"></small><div id="ar" hidden><button id="calibrate" class="secondary">Calibrate positions</button><button class="secondary" id="dress">AR gear</button><button class="secondary" id="photo">${icon(Camera, 18)} Save photo</button></div>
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
      cam.wear(mask)
      cam.grin(child().crystalAR ? gear(child(), 'teeth')?.art : null)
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
        'AR gear',
        '<p>Face the camera to wear a friend. Unlock more as you travel.</p><div class="closet"><button class="secondary">Off</button><button class="secondary"><img src="./tooth.svg" alt="Tooth"></button>' +
          friends
            .map(
              (name, i) =>
                `<button class="secondary" ${!friendOpen(i) ? 'disabled' : ''}>${friendImg(i)}${!friendOpen(i) ? icon(Lock, 15) : ''}</button>`,
            )
            .join('') +
          '</div>',
      )
      const maskOptions = masks.filter((m) => owns(child(), m))
      modal.insertAdjacentHTML(
        'beforeend',
        '<h3>Wearables</h3><div class="closet masks"><button class="secondary">Off</button>' +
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
      plain = false,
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
    const scan = trainer({
      camera: current,
      player: child(),
      save,
      reset,
      popup,
      chime,
    })
    const modes = [...document.querySelectorAll('.pick-brush button')]
    function selectCamera(i) {
      reset()
      music.hush()
      plain = i === 1
      timed = i !== 0
      current.timed = timed
      anchors = []
      warning = ''
      calibrating = false
      $('#calibrate').hidden = timed
      $('#calibrate').textContent = 'Calibrate positions'
      $('#instruction').textContent = timed
        ? 'Any toothbrush · Stars follow the timer.'
        : 'Fit your face in the oval and show the dotted end.'
      modes.forEach((b, index) => b.setAttribute('aria-pressed', i === index))
      scan.set(plain ? (scan.saved() ? 'ready' : 'intro') : 'off')
      update()
    }
    modes.forEach((b, i) => (b.onclick = () => selectCamera(i)))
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
      if (scan.learning) {
        scan.click()
        return
      }
      if (plain && cam.observation?.angle == null) return
      if (!calibrating) {
        if (anchors.length !== 3) anchors = []
        begin(!timed, plain)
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
      if (scan.update()) return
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
      const available = plain
        ? cam.observation?.angle != null
        : timed || (anchors.length === 3 ? !!cam.offset : cam.visible)
      const watching = auto && !document.hidden && !modal.open
      const n = next(
        performance.now(),
        watching && available && cam.ready,
        watching,
      )
      if (n === 0) {
        begin(!timed, plain)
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
          ? plain
            ? 'Face guide unavailable · Choose Timed'
            : 'Face guide unavailable · Start manually'
          : cam.effects === 'loading'
            ? 'Getting the face guide ready…'
            : cam.dark && (!cam.hasFace || !available) && !n
              ? 'A little dark! Turn on a light in front of you.'
              : faceHint ||
                (!available
                  ? plain
                    ? 'Show the handle beside your mouth'
                    : 'Show the dots on the bottom of your brush'
                  : !auto
                    ? 'Ready when you are!'
                    : n
                      ? 'Get ready!'
                      : cam.ready
                        ? 'Hold steady…'
                        : 'Bring the brush near your mouth')
      setText(
        '#status',
        plain && available && !faceHint && !n
          ? 'Brush found · ' + (auto ? 'Hold steady' : 'Ready when you are')
          : hint,
      )
    }
    selectCamera(scan.saved() ? 1 : 0)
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
function begin(tracking, plain = false) {
  clearInterval(timer)
  const mirror = $('.mirror')
  mirror?.querySelector('.aim')?.remove()
  mirror?.querySelector('.count')?.remove()
  enter()
  session = {
    elapsed: 0,
    task: mission?.task,
    counts: Array(6).fill(0),
    fresh: !!mission && !completed(child()).has(mission.stage),
    zoneMs: duration(child()) * 1000,
    last: performance.now(),
    zone: -1,
    paused: false,
    tracking,
    plain,
    observed: plain ? { visible: 0, moving: 0 } : null,
    mirroredTimer: !!mirror && !tracking,
    activity: Array(6).fill(0),
    full: Array(6).fill(false),
    motion: tracking ? Array(6).fill(0) : null,
    collected: 0,
    phase: -1,
    world: mission?.world.id ?? freeWorld,
    // The egg only appears when this round really hatches a new friend.
    hatching:
      !!mission &&
      !mission.chapter &&
      !mission.stop &&
      !completed(child()).has(mission.stage),
    moving: false,
  }
  wake()
  main.insertAdjacentHTML(
    'beforeend',
    `<section class="game${session.task?.boss || session.task?.cache ? ' boss-round' : ''}">
    <div class="readout"><span>${icon(Timer)}<span id="time">${clock(6 * duration(child()))}</span></span><span id="mode">${plain ? 'My brush · Timed' : tracking ? 'Camera' : 'Timer only'}</span><span class="tally">${art('drop', session.world)}<span id="points">0 / ${most}</span></span></div>
    <div class="segments">${'<div><b></b></div>'.repeat(6)}</div>
    <div class="target"><div class="teeth" aria-hidden="true">${[0, 1, 2, 5, 4, 3].map((z) => '<div data-zone="' + z + '"><i></i><i></i><i></i></div>').join('')}</div><h2 id="zone"></h2></div><p id="tip"></p>
    <div class="scene"><div class="model"></div></div>
    <div class="nursery">${session.task?.boss ? spell(session.world) : session.task?.cache ? `<div class="incubator strongbox">${chestArt(session.world)}<div>${'<i></i>'.repeat(6)}</div></div>` : buddy(session.world, creature(session.world, form(session.world)))}${session.task ? '<div class="objective"></div>' : ''}</div>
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
  $('.model').teeth = gear(child(), 'teeth')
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
        score: session.lastZone === session.zone ? session.fraction : 0,
      },
    session.world % 3,
  )
  if (session.task?.kind === 2)
    for (const idx of session.task.special)
      $('.segments').children[idx].classList.add('star-zone')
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
    speak(promptKey(s.zone, s.phase, Math.floor(s.elapsed / s.zoneMs)))
    if (!lock || lock.released) wake()
  }
  $('dialog .cta').onclick = resume
  $('dialog .link').onclick = route
  if (cam)
    $('#switch').onclick = () => {
      cam.close()
      cam = null
      s.tracking = false
      s.plain = false
      s.mixed = true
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
function plainHint(reading, zone) {
  if (reading?.angle == null) return 'Timed · Keep the handle in view'
  if (reading.side != null && reading.side !== [0, 1, 2, 2, 1, 0][zone])
    return 'Follow the guide · ' + zones[zone]
  return reading.moving
    ? 'Great moves! · Timed'
    : 'Brush found · Gentle circles'
}
function tick() {
  const s = session
  if (!s || s.paused) return
  const now = performance.now(),
    dt = Math.min(500, now - s.last)
  s.last = now
  s.elapsed += dt
  music.score(s.elapsed, s.world, s.task?.boss, s.zoneMs)
  const step = Math.floor(s.elapsed / s.zoneMs),
    zone = mission?.order[step] ?? step,
    within = s.elapsed % s.zoneMs
  if (s.zone !== zone) {
    if (s.zone >= 0) {
      $('.segments').children[step - 1].firstChild.style.width = '100%'
    }
    if (zone >= 6) {
      finish()
      return
    }
    s.zone = zone
    if (!s.task?.boss && !s.task?.cache) hatch(step, s.hatching)
    if (step) bounce($('.target'))
    $('#zone').textContent = zones[zone]
    document.querySelectorAll('[data-zone]').forEach((el) => {
      const index = Number(el.dataset.zone)
      el.classList.toggle('active', index === zone)
      el.classList.toggle('earned', s.full[index])
    })
    if (step === 5) chime(523, 659, 784, 1047)
    else if (step > 0) chime(600, 820)
    speak('zone' + zone)
  }
  const left = Math.ceil((6 * s.zoneMs - s.elapsed) / 1000)
  setText(
    '#time',
    Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'),
  )
  $('.segments').children[step].firstChild.style.width =
    (within * 100) / s.zoneMs + '%'
  const tip = within < s.zoneMs * 0.4 ? 0 : within < s.zoneMs * 0.75 ? 1 : 2
  setText(
    '#tip',
    tips[tip] + ' · ' + Math.ceil((s.zoneMs - within) / 1000) + 's',
  )
  if (s.phase !== tip) {
    s.phase = tip
    if (tip > 0) speak(promptKey(zone, tip, step))
  }
  const reading = s.plain ? cam.observation : null
  if (reading?.angle != null) {
    s.observed.visible += dt
    if (reading.moving) s.observed.moving += dt
  }
  // Position is a hint, never a penalty, and a brush the camera cannot
  // find is given the benefit of the doubt. Only a brush that is in view
  // and holding still stops the count.
  const seen = s.tracking && cam.visible
  const aligned = !seen || matches(cam.offset, anchors, zone)
  const valid = !seen || cam.moving
  s.moving = valid
  if (s.tracking) {
    $('.ring').classList.toggle('moving', seen && cam.moving)
    if (seen && cam.moving) s.motion[zone] += dt
  }
  if (valid) s.activity[zone] += dt
  const caught = collect(s, zone, dt, valid)
  s.fraction = s.loot / perZone
  if (caught) {
    if (s.loot % 2 === 0) chime([523, 659, 784, 880, 1047][s.loot / 2 - 1])
    fly(
      (seen && $('.ring')) || $('.model'),
      $('.incubator'),
      art('drop', s.world),
    )
    bounce($('.tally'))
    if (s.loot === perZone) {
      s.full[zone] = true
      chime(720, 980)
      $('.teeth .active').classList.add('earned')
      $('.segments').children[step].classList.add('won')
    }
  }
  updateQuest(s, step, music.fx)
  setText('#points', s.collected + ' / ' + most)
  setText(
    '#status',
    s.plain
      ? plainHint(reading, zone)
      : !s.tracking
        ? cam
          ? 'Timed · Zone ' + (step + 1) + ' of 6'
          : s.task?.boss
            ? s.gone === 6
              ? 'Spell broken! Keep brushing gently.'
              : 'Free ' +
                companions[s.world] +
                ' · Zone ' +
                (step + 1) +
                ' of 6'
            : s.task?.cache
              ? s.gone === 6
                ? 'Treasure unlocked!'
                : 'Brush to light gem ' + (s.gone + 1) + ' of 6'
              : mission?.chapter
                ? `${chapters[mission.chapter][0]} · ${step + 1}/6 ${chapters[mission.chapter][1]}`
                : `Zone ${step + 1} of 6 · ${s.hatching ? ['Help ' + companions[s.world] + ' hatch!', 'The egg is warming up!', 'A tiny crack!', 'Halfway there!', 'Almost ready!', companions[s.world] + ' hatched!'][step] : companions[s.world] + ' is cheering you on!'}`
        : !cam.visible
          ? 'Keep brushing! Show Finn the dots if you can'
          : !cam.moving
            ? 'Brush in gentle circles'
            : s.full[zone]
              ? 'Zone complete! Keep going!'
              : !aligned
                ? 'Great moves! Try the ' + zones[zone].toLowerCase()
                : 'Great moves!',
  )
}
// Same window on purpose: a home-screen app then keeps both games inside it.
function openSnake() {
  let url = '../snakeclash/'
  try {
    url = link(localStorage)
  } catch {}
  location.href = url
}
function finish() {
  const p = child(),
    m = mission,
    world = session.world,
    seconds = session.zoneMs / 1000
  const collected = session.collected,
    stars = starsFor(collected)
  const old = total()
  const before = completed(p)
  const advanced = !!m && !before.has(m.stage)
  const first = advanced && !m.chapter && !m.stop,
    finale = advanced && m.finale
  // The prize is settled and saved now. Choosing a chest only reveals it,
  // so leaving this screen early loses nothing.
  const { coins, gift, friend, bonus, surprise } = m
    ? awardQuest(p, m, before, session.counts)
    : treasure(p, worlds[world], false, false)
  const rescued = advanced && session.task?.boss
  const extras = [
    bonus && 'Quest +3',
    surprise && 'Hidden coin +1',
    friend && 'Friend +' + friend,
    finale && 'Chest +10',
  ].filter(Boolean)

  p.history.push({
    date: Date.now(),
    stars,
    seconds,
    coins,
    gift: gift?.id,
    camera: !!session.motion || !!session.observed,
    observed: session.observed ?? undefined,
    mirroredTimer: session.mirroredTimer,
    motion: session.motion,
    mixed: !!session.mixed,
    calibrated: anchors.length === 3,
    collected,
    of: most,
    stage: m?.stage ?? null,
  })
  const chapterBase = m ? baseFor(world, m.chapter) : null
  const after = completed(p)
  const winged =
    advanced && growth(m.world, before) < 2 && growth(m.world, after) === 2
  const cleared = advanced && worldProgress(after, m.world) === m.world.size
  const next = cleared && nextWorld(after, world, p)
  const sideRoute =
    finale && nextStage(after, chapterBase, null, m.world) != null
  const onward = advanced ? nextRegions(after, m.world, m.chapter) : []
  const exits = finale ? onward : []
  const newBridge = !finale
    ? onward.find((c) => !accessible(before, baseFor(world, c), m.world))
    : null
  const newChapter = exits.length > 0
  if (advanced) {
    p.lastStop = m.stage
    const ch = exits[0] ?? m.chapter
    p.mapBase = baseFor(world, ch)
    p.routes[world] = ch
  }
  const badges = award(p)
  const prizes = costs.flatMap((v, i) => (old < v && total() >= v ? [i] : []))
  save()
  let snakeGift = false
  try {
    snakeGift = earn(localStorage, p)
  } catch {}
  cleanup()
  chime(523, 659, 784, 1046)
  const message =
    after.size === journeyLength(p)
      ? 'All worlds complete!'
      : cleared
        ? m.world.name + ' complete!'
        : newChapter
          ? exits.length > 1
            ? 'Choose your next island'
            : 'Travel to ' + m.world.islands[exits[0]]
          : badges.length
            ? 'Badge earned · ' +
              badges[0].name +
              (badges.length > 1 ? ' +' + (badges.length - 1) : '')
            : streak(p) + ' day streak!'
  document.body.classList.add('show-finish')
  window.scrollTo(0, 0)
  main.innerHTML = `<section class="page finish">
   ${sparks(18)}
   <h1>${rescued ? 'Spell broken!' : winged ? 'New wings!' : finale ? 'Treasure unlocked!' : 'Well done!'}</h1>
   ${rescued || winged ? `<button class="promotion"><img src="${creature(world, rescued ? 3 : 2)}" alt=""><span>${rescued ? guardianName(world) : companions[world] + ' grew wings!'}<small>${rescued ? 'Equip for +2 coins on new quests' : '+1 coin on new quests here'}</small></span></button>` : ''}
   <div class="stars" role="img" aria-label="${collected} of ${most}">${Array.from({ length: 6 }, (_, i) => `<span style="--i:${i};--fill:${Math.max(0, Math.min(1, collected / perZone - i))}"><img src="./prop5.webp" alt=""><img src="./prop5.webp" alt=""></span>`).join('')}</div>
   <p>${clock(6 * seconds)} · ${collected} of ${most} ${worlds[world].item}</p>
   <h2 class="pick" aria-live="polite">${finale ? 'Pick a chest · +10 bonus coins!' : 'Pick a treasure chest!'}</h2>
   <div class="chests">${chestColors.map((color, i) => `<button class="chest" style="--i:${i}" aria-label="${color} chest">${chestArt(i)}${chestArt(i, true)}<span class="haul"></span></button>`).join('')}</div>
   <a href="#shop" class="wallet">${art('drop', 10)} +${coins} coins ${extras.length ? ' · ' + extras.join(' · ') : ''} ${icon(ChevronRight, 18)}</a>
   ${gift ? '<button class="secondary equip">Equip ' + gift.name + '</button>' : ''}
   ${first || prizes.length ? '<div class="new-pals">' + (first ? art('baby', world) : '') + prizes.map(friendImg).join('') + '<strong>' + [...(first ? [companions[world]] : []), ...prizes.map((i) => friends[i])].join(' · ') + ' joined you!</strong></div>' : ''}
   <a class="achievement" href="#progress">${message}</a>${snakeGift ? `<button class="secondary snake-gift">${icon(Gift, 20)} Open your Snake Clash gift</button>` : ''}${saved ? '' : '<p>Device storage unavailable. Progress is temporary.</p>'}
   <button id="victory" class="secondary">${icon(Camera, 20)} Take a victory photo</button>
   <button class="cta">${next ? 'Next · ' + next.world.name : newChapter ? m.world.islands[exits[0]] : 'Back to map'} ${icon(ChevronRight)}</button>
   <div class="finish-links">${next ? '<button class="link" id="other-path">Stay in ' + m.world.name + '</button>' : ''}${newBridge != null ? '<button class="link" data-sail="' + newBridge + '">New bridge to ' + m.world.islands[newBridge] + ' →</button>' : ''}${exits
     .slice(1, 3)
     .map(
       (i) =>
         '<button class="link" data-sail="' +
         i +
         '">' +
         m.world.islands[i] +
         '</button>',
     )
     .join(
       '',
     )}${newChapter && sideRoute ? '<button class="link" id="other-path">Explore other path</button>' : ''}<a class="link" href="#rewards">My gear</a></div></section>`
  burst(innerWidth / 2, innerHeight * 0.3, 54, true)
  music.fx(rescued ? 'victory' : 'reward', world)
  speak(rescued ? 'rescued' : winged ? 'evolved' : finale ? 'win' : 'done')
  if ($('.promotion'))
    $('.promotion').onclick = () => {
      p.costume = world + 6
      save()
      $('.promotion small').textContent = 'Equipped ✓'
      music.fx('bonus', world)
    }
  const page = $('.finish')
  page.classList.add('picking')
  const revealedAt = performance.now()
  const boxes = [...document.querySelectorAll('.chest')]
  const show = (box, { coins, gift }) =>
    (box.querySelector('.haul').innerHTML =
      (gift ? gearArt(gift) : '') +
      '<b>' +
      art('drop', 10) +
      ' ' +
      coins +
      '</b>')
  boxes.forEach(
    (box, color) =>
      (box.onclick = () => {
        if (!page.classList.contains('picking')) return
        reveal(box, color, coins, gift, finale, (event) =>
          music.fx(event, world),
        )
        page.classList.remove('picking')
        $('.pick').textContent = gift
          ? 'You found ' + gift.name + '!'
          : coins + ' coins!'
        // The other chests slip away unopened, so there is nothing to regret.
        for (const other of boxes) {
          other.disabled = true
          if (other !== box) other.classList.add('missed')
        }
        box.classList.add('open', 'chosen')
        show(box, { coins, gift })
        if (
          surprise &&
          !gift &&
          !rescued &&
          !winged &&
          performance.now() - revealedAt > 4200
        )
          speak('trail')
      }),
  )
  if (gift)
    $('.equip').onclick = () => {
      p.mask = gift.id
      save()
      chime(730, 990)
      $('.equip').textContent = 'Equipped ✓'
      $('.equip').disabled = true
      bounce($('.chest.chosen'))
      burst(...center($('.chest.chosen')), 18)
    }
  if (snakeGift) $('.snake-gift').onclick = openSnake
  $('#victory').onclick = () =>
    photoBooth({ player: p, gift, modal, popup, friendPath, chime })
  $('.finish .cta').onclick = () => {
    if (next) {
      p.routes[next.world.id] = next.chapter
      p.mapBase = baseFor(next.world.id, next.chapter)
      save()
    }
    if (advanced) document.body.classList.add('advanced')
    if (location.hash === '#brush' || !location.hash) route()
    else location.hash = '#brush'
  }
  document.querySelectorAll('[data-sail]').forEach(
    (b) =>
      (b.onclick = () => {
        const ch = Number(b.dataset.sail)
        p.routes[world] = ch
        p.mapBase = baseFor(world, ch)
        save()
        route()
      }),
  )
  if ($('#other-path'))
    $('#other-path').onclick = () => {
      p.routes[world] = m.chapter
      p.mapBase = chapterBase
      save()
      route()
    }
  for (const a of document.querySelectorAll('nav a,.finish a,.brand'))
    if (a.hash === location.hash) a.onclick = route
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
