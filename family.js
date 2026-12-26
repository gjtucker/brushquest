import { exportLink } from './passport.js'
import { upgrade } from './journey.js'
import {
  dayKey,
  daysFor,
  streak,
  duration,
  clock,
  adjust,
  award,
} from './habits.js'
import { guide } from './guide.js'
export function migrate(data) {
  if (!data.children) {
    data.children = [
      {
        name: 'Player 1',
        started: data.history?.[0]?.date || Date.now(),
        history: data.history || [],
      },
    ]
    delete data.history
    data.active = 0
  }
  delete data.pin
  delete data.salt
  for (const person of data.children) {
    upgrade(person)
    award(person)
  }
}
export const labels = [
  'Top left',
  'Top front',
  'Top right',
  'Bottom right',
  'Bottom front',
  'Bottom left',
]
const safe = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
const localDay = (t) => new Date(t).toDateString()
export function summary(child, now = new Date()) {
  const days = daysFor(child)
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - 6 + i)
    const count = days.get(dayKey(d)) || 0
    return {
      d,
      count,
      missed:
        !count &&
        d < new Date(child.started || child.history[0]?.date || now) &&
        localDay(d) !== localDay(child.started || child.history[0]?.date || now)
          ? null
          : i === 6
            ? 0
            : Math.max(0, 2 - count),
    }
  })
  return week
}
export function family(data, popup, save, route, offerSave, connectSnake) {
  const $ = (s) => document.querySelector('dialog ' + s)
  function picker() {
    popup(
      'Who’s brushing?',
      data.children
        .map(
          (p, i) =>
            `<button class="secondary player"><img src="./friend${i % 6}.webp" alt="">${safe(p.name)} ${i === data.active ? '✓' : ''}</button>`,
        )
        .join('') + '<button class="link parents">Parent dashboard</button>',
    )
    document.querySelectorAll('.player').forEach(
      (button, i) =>
        (button.onclick = () => {
          data.active = i
          save()
          route()
        }),
    )
    $('.parents').onclick = gate
  }
  function gate(onOpen) {
    const a = 2 + Math.floor(Math.random() * 8),
      b = 2 + Math.floor(Math.random() * 8)
    popup(
      'For parents',
      `<form><p>Solve to open the parent dashboard</p>
    <h3 class="puzzle">${a} × ${b} = ?</h3>
    <input aria-label="Answer" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" autocomplete="off" required>
    <p role="alert"></p><button class="cta">Open dashboard</button></form>`,
    )
    $('input').focus()
    $('form').onsubmit = (e) => {
      e.preventDefault()
      if (Number($('input').value) !== a * b) {
        $('[role=alert]').textContent = 'Try again.'
        $('input').select()
        return
      }
      if (typeof onOpen === 'function') return onOpen()
      if (location.hash === '#progress')
        document.querySelector('dialog').addEventListener(
          'close',
          () => {
            if (
              location.hash === '#progress' &&
              !document.querySelector('dialog').open
            )
              route()
          },
          { once: true },
        )
      dashboard(data.active)
    }
  }
  function corrections(i) {
    clearReport()
    const p = data.children[i]
    const today = dayKey(Date.now())
    const entries = Object.entries(p.offline || {})
      .sort()
      .reverse()
    popup(
      'Edit streak',
      `<form class="corrections"><p>${safe(p.name)} · ${streak(p)} day streak</p>
    <p>Count brushing away from the app, including vacation days. Choose one date or a range.</p>
    <label>From <input id="from" required type="date" value="${today}" min="2000-01-01" max="${today}"></label>
    <label>Through <input id="until" required type="date" value="${today}" min="2000-01-01" max="${today}"></label>
    <label>Offline per day<select id="howmany"><option value="1">1 brush</option><option value="2">2 brushes</option><option value="0">Clear offline</option></select></label>
    <small>Replaces offline counts for these dates. Recorded sessions stay unchanged.</small>
    <p role="alert"></p><button class="cta">Save dates</button><button class="link" type="button">Cancel</button></form>
    ${entries.length ? '<details><summary>Offline days (' + entries.length + ')</summary>' + entries.map(([date, n]) => '<p>' + safe(date) + ' · ' + Number(n) + '</p>').join('') + '</details>' : ''}`,
    )
    $('#from').onchange = () => ($('#until').value = $('#from').value)
    $('.link').onclick = () => dashboard(i)
    $('form').onsubmit = (e) => {
      e.preventDefault()
      if (
        !adjust(
          p,
          $('#from').value,
          $('#until').value,
          Number($('#howmany').value),
        )
      ) {
        $('[role=alert]').textContent = 'Check the start and end dates.'
        return
      }
      award(p)
      save()
      dashboard(i)
    }
  }
  let stopReport
  function clearReport() {
    stopReport?.()
    stopReport = null
  }
  document.querySelector('dialog').addEventListener('close', clearReport)
  function dashboard(i) {
    clearReport()
    const child = data.children[i],
      week = summary(child)
    popup(
      'Parent dashboard',
      `<div class="profiles">${data.children.map((p, k) => `<button class="secondary" aria-pressed="${i === k}">${safe(p.name)}</button>`).join('')}<button class="secondary add">+ Add child</button></div>
    <h3>${safe(child.name)} · ${streak(child)} day streak</h3>
    <div class="profiles"><button class="secondary rename">Edit name</button><button class="secondary fix">Edit streak</button></div><div class="profiles"><button class="secondary share">Progress link</button><button class="secondary import-save">Paste link</button></div>
    <label>Time per zone<select id="duration">${[20, 25, 30].map((n) => `<option value="${n}" ${n === duration(child) ? 'selected' : ''}>${n}s · ${clock(n * 6)} total</option>`).join('')}</select></label>
    <label>Snake Clash gifts<input id="snake-gifts" type="checkbox" ${child.snakeGifts ? 'checked' : ''}></label>
    <small>Each finished brushing brings a gift in Snake Clash, up to two a day. Use the Snake Clash button on the map to open them.</small>
    <p>${week[6].count} of 2 sessions today · ${week.reduce((n, d) => n + d.missed, 0)} missed in the previous six days</p>
    <div class="week">${week.map(({ d, count, missed }) => `<div>${d.toLocaleDateString('en', { weekday: 'short' })}<b class="${missed ? 'short' : ''}">${missed === null ? '–' : count + '/2'}</b></div>`).join('')}</div>
    <h3>Recent sessions</h3>
    ${
      child.history.length
        ? child.history
            .slice(-10)
            .reverse()
            .map(
              (
                h,
              ) => `<details><summary>${new Date(h.date).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · ${clock(6 * duration(h))} · ${h.stars} ★</summary>
     ${
       h.mixed
         ? '<p>Switched from camera to timer · No full-session zone measurements</p>'
         : h.observed
         ? `<p>My brush · Timed stars</p><p>Handle found for ${Math.round(h.observed.visible / 1000)}s · Estimated motion for ${Math.round(h.observed.moving / 1000)}s</p><small>Experimental direction estimates. Tooth coverage is unknown.</small>`
         : h.motion
           ? `<p>${h.calibrated ? 'Position and motion' : 'Motion only'} · ${Math.round(h.motion.reduce((a, b) => a + b, 0) / (duration(h) * 60))}% of session tracked</p>
     <div class="model report-model"></div><p>Mint shows at least 8 seconds of activity. Gold shows less.</p>
     ${labels.map((z, j) => `<div class="report"><span>${z}</span><meter min="0" max="${duration(h) * 1000}" value="${h.motion[j]}"></meter>${(h.motion[j] / 1000).toFixed(1)}s</div>`).join('')}
     <p>Under 8s of activity during the prompt · ${labels.filter((_, j) => h.motion[j] < 8000).join(', ') || 'None'}</p>`
           : '<p>' +
             (h.camera
               ? 'Older recording'
               : h.mirroredTimer
                 ? 'Timed with mirror'
                 : 'Timer only') +
             ' · No zone measurements</p>'
     }
    </details>`,
            )
            .join('')
        : '<p>No completed sessions yet.</p>'
    }
    <p>Activity estimates reflect brush movement during each prompt. They cannot confirm tooth contact or cleaning. Missing camera data may mean the dots were out of view.</p>

    <button class="link reset">Reset this child’s progress</button>`,
    )
    document.querySelectorAll('dialog details').forEach((detail, index) => {
      detail.ontoggle = () => {
        if (!detail.open) {
          detail.stop?.()
          return
        }
        document.querySelectorAll('dialog details').forEach((d) => {
          if (d !== detail) d.open = false
        })
        clearReport()
        const h = child.history.at(-1 - index)
        if (!h.motion) return
        stopReport = detail.stop = guide(
          detail.querySelector('.model'),
          () => ({
            zone: 1,
            surface: 0,
            time: 0,
            score: 0,
            report: h.motion,
            paused: true,
          }),
        )
      }
    })
    document
      .querySelectorAll('.profiles button[aria-pressed]')
      .forEach((btn, k) => (btn.onclick = () => dashboard(k)))
    $('.import-save').onclick = () => {
      clearReport()
      popup(
        'Paste progress link',
        `<form><p>Add a separate player from another device.</p><input id="import-link" aria-label="Paste progress link" type="text" maxlength="2048" required autocomplete="off" autocapitalize="off" spellcheck="false"><button class="cta">Check link</button><button type="button" class="link">Back</button></form>`,
      )
      $('#import-link').focus()
      $('form').onsubmit = (e) => {
        e.preventDefault()
        const code = $('#import-link').value.trim().split('#save=').at(-1)
        offerSave(code, true)
      }
      $('.link').onclick = () => dashboard(i)
    }
    $('.share').onclick = () => {
      clearReport()
      exportLink(child, popup, () => dashboard(i))
    }
    $('.fix').onclick = () => corrections(i)
    $('#duration').onchange = (e) => {
      child.seconds = Number(e.target.value)
      save()
    }
    $('#snake-gifts').onchange = (e) => {
      connectSnake(child, e.target.checked)
      save()
    }
    $('.add').onclick = () => edit()
    $('.rename').onclick = () => edit(i)
    $('.reset').onclick = () => {
      clearReport()
      popup(
        'Reset progress?',
        `<p>Clear all sessions and rewards for ${safe(child.name)}?</p><button class="cta">Reset progress</button><button class="link">Cancel</button>`,
      )
      $('.cta').onclick = () => {
        data.children[i] = {
          name: child.name,
          seconds: duration(child),
          history: [],
          started: Date.now(),
        }
        upgrade(data.children[i])
        save()
        route()
      }
      $('.link').onclick = () => dashboard(i)
    }
  }
  function edit(i) {
    clearReport()
    popup(
      i == null ? 'Add child' : 'Rename child',
      `<form><p>Use a nickname on this device.</p><input aria-label="Nickname" maxlength="18" required pattern=".*\\S.*"><button class="cta">Save</button></form>`,
    )
    $('input').value = data.children[i]?.name || ''
    $('form').onsubmit = (e) => {
      e.preventDefault()
      const name = $('input').value.trim()
      if (!name) return
      if (i == null) {
        data.children.push({ name, history: [], started: Date.now() })
        data.active = data.children.length - 1
        upgrade(data.children[data.active])
      } else data.children[i].name = name
      save()
      route()
    }
  }
  return { picker, gate }
}
