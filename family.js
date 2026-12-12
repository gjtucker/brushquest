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
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - 6 + i)
    const count = child.history.filter(
      (h) => localDay(h.date) === localDay(d),
    ).length
    return {
      d,
      count,
      missed:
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
async function derive(pin, salt) {
  const encode = (s) => new TextEncoder().encode(s)
  const key = await crypto.subtle.importKey(
    'raw',
    encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encode(salt), iterations: 160000 },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
}
export function family(data, popup, save, route) {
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
  function gate() {
    popup(
      'For parents',
      `<form><p>${data.pin ? 'Enter your four-digit parent PIN.' : 'Choose a four-digit parent PIN for this browser. Keep it safe. It cannot be recovered.'}</p>
   <input aria-label="Parent PIN" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required>
   <p role="alert"></p><button class="cta">${data.pin ? 'Open dashboard' : 'Set PIN'}</button></form>`,
    )
    const form = $('form')
    form.onsubmit = async (e) => {
      e.preventDefault()
      if (!crypto.subtle) {
        $('[role=alert]').textContent =
          'Use HTTPS or localhost to set up the parent PIN.'
        return
      }
      const salt = data.salt || crypto.randomUUID()
      const hash = await derive($('input').value, salt)
      if (!form.isConnected || !document.querySelector('dialog').open) return
      if (data.pin && hash !== data.pin) {
        $('[role=alert]').textContent = 'Incorrect PIN. Try again.'
        return
      }
      data.salt = salt
      data.pin = hash
      save()
      dashboard(data.active)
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
    <h3>${safe(child.name)}</h3>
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
              ) => `<details><summary>${new Date(h.date).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · 2 min · ${h.stars} ★</summary>
     ${
       h.motion
         ? `<p>${h.mixed ? 'Switched to timer' : h.calibrated ? 'Position and motion' : 'Motion only'} · ${Math.round(h.motion.reduce((a, b) => a + b, 0) / 1200)}% of session tracked</p>
     <div class="model report-model"></div><p>Mint shows at least 8 seconds of activity. Gold shows less.</p>
     ${labels.map((z, j) => `<div class="report"><span>${z}</span><meter min="0" max="20000" value="${h.motion[j]}"></meter>${(h.motion[j] / 1000).toFixed(1)}s</div>`).join('')}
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
    <button class="secondary rename">Rename child</button>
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
    $('.add').onclick = () => edit()
    $('.rename').onclick = () => edit(i)
    $('.reset').onclick = () => {
      clearReport()
      popup(
        'Reset progress?',
        `<p>Clear all sessions and rewards for ${safe(child.name)}?</p><button class="cta">Reset progress</button><button class="link">Cancel</button>`,
      )
      $('.cta').onclick = () => {
        child.history = []
        child.level = 0
        child.costume = -1
        child.mask = null
        child.brush = 0
        child.started = Date.now()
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
      } else data.children[i].name = name
      save()
      route()
    }
  }
  return { picker, gate }
}
