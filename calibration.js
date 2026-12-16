import { readClip } from './clip.js'
import { fitBrush, fitPose, validBrush } from './plain.js'
import { angleError } from './axis.js'

const names = ['left', 'front', 'right']
const $ = (s) => document.querySelector(s)
// Side-on projection of the fitted sections. The bristles are illustrative.
function swatch(model) {
  const [neck, mid, grip] = model.sections
  const color = (s) => 'rgb(' + s.rgb.join(',') + ')'
  const r = (s) => Math.max(3, Math.round(s.radius * 192))
  const a = r(neck),
    b = r(mid),
    c = r(grip)
  return `<svg class="swatch" viewBox="0 -18 196 36" aria-label="Scanned brush colors and shape">
 <defs><linearGradient id="paint"><stop stop-color="${color(neck)}"/><stop offset=".5" stop-color="${color(mid)}"/><stop offset="1" stop-color="${color(grip)}"/></linearGradient></defs>
 <path stroke="#fff" stroke-width="10" stroke-dasharray="3 1" d="M7 -8H32"/>
 <path fill="url(#paint)" stroke="#fff9" d="M6 4Q0 0 6 -4L32 -4L62 -${a}L90 -${b}L134 -${c}H181Q195 0 181 ${c}H134L90 ${b}L62 ${a}L32 4Z"/>
 <path d="M63 -1L178 -2" stroke="#fff6" stroke-width="2"/></svg>`
}
export function trainer({ camera, player, save, reset, popup, chime }) {
  const root = $('.setup'),
    title = $('.setup h2'),
    prompt = $('#instruction'),
    status = $('#status'),
    action = $('.setup .cta')
  root
    .querySelector('.mirror')
    .insertAdjacentHTML(
      'beforeend',
      '<div class="scan-lane" aria-hidden="true"><i></i></div>',
    )
  prompt.insertAdjacentHTML('afterend', '<div class="scan-steps" hidden></div>')
  status.insertAdjacentHTML('afterend', '<div class="brush-info" hidden></div>')
  const info = $('.brush-info'),
    steps = $('.scan-steps')
  let stage = 'off',
    model,
    frames = [],
    poses = [],
    tolerances = [],
    since,
    lastTime,
    lastGood
  const saved = () => (validBrush(player.plainBrush) ? player.plainBrush : null)
  function set(next) {
    reset()
    stage = next
    root.dataset.training = next
    const active = next !== 'off'
    root.classList.toggle('learning', ['scan', 'pose', 'review'].includes(next))
    frames = []
    since = performance.now()
    lastGood = lastTime = 0
    info.hidden = !active
    steps.hidden = !root.classList.contains('learning')
    info.innerHTML = ''
    title.textContent = 'Ready to brush?'
    camera.trackBrush(null)
    action.disabled = false
    if (!active) return
    const step = stage === 'scan' ? 0 : stage === 'pose' ? poses.length + 1 : 4
    steps.innerHTML = ['Scan', 'Left', 'Front', 'Right']
      .map(
        (s, i) =>
          `<span class="${i < step ? 'done' : i === step ? 'now' : ''}">${i < step ? '✓ ' : ''}${s}</span>`,
      )
      .join('')
    if (stage === 'intro') {
      prompt.textContent =
        'Teach the camera your toothbrush. No colored dots needed.'
      info.innerHTML =
        '<small>About 15 seconds · Timed stars. Only the brush profile is kept on this device.</small><input id="clip" type="file" accept="video/*" hidden><button id="video-file">Use a short video</button>'
      if (saved()) {
        info.insertAdjacentHTML(
          'beforeend',
          '<button id="back-scan">Cancel</button>',
        )
        $('#back-scan').onclick = () => set('ready')
      }
      $('#video-file').onclick = () => $('#clip').click()
      $('#clip').onchange = (e) => {
        const file = e.target.files[0]
        e.target.value = ''
        if (!file) return
        readClip(file, popup, (profile) => {
          if (!root.isConnected) return
          poses = []
          model = profile
          set('pose')
        })
      }
      status.textContent = 'Try a plain, contrasting background.'
      action.textContent = 'Scan my brush'
      return
    }
    if (stage === 'ready') {
      action.disabled = true
      model = saved()
      camera.trackBrush(model)
      prompt.textContent =
        'Bring your brush to your mouth. Stars follow the timer.'
      info.innerHTML =
        swatch(model) +
        '<button id="rescan">Rescan</button><button id="forget">Forget</button>'
      $('#rescan').onclick = () => set('intro')
      $('#forget').onclick = () => {
        reset()
        popup(
          'Forget this brush?',
          '<p>Remove this player’s saved scan. Game progress and gear stay the same.</p><button class="cta">Forget brush</button>',
        )
        $('dialog .cta').onclick = () => {
          delete player.plainBrush
          save()
          $('dialog').close()
          set('intro')
        }
      }
      return
    }
    info.innerHTML =
      '<progress max="1" value="0" aria-label="Scan progress"></progress><button id="back-scan">Cancel</button>'
    $('#back-scan').onclick = () => set(saved() ? 'ready' : 'intro')
    if (stage === 'scan') {
      poses = []
      model = null
      title.textContent = 'Show your brush'
      prompt.textContent =
        'Bristles up. Hold the base, fill the guide and slowly turn the handle.'
      status.textContent = 'Line up the whole brush'
      action.disabled = true
      action.textContent = 'Scanning…'
      camera.trackBrush('scan')
    } else if (stage === 'pose') {
      title.textContent = 'Brush the ' + names[poses.length]
      prompt.textContent =
        'Face the camera. Rest the brush on your ' +
        ['left teeth', 'front teeth', 'right teeth'][poses.length] +
        '. Keep the handle visible.'
      status.textContent = 'Look for the glowing line'
      camera.trackBrush(model)
      action.textContent = 'Skip side practice'
    } else {
      title.textContent = 'Try it out!'
      prompt.textContent =
        'Move your brush gently. Does the line follow the handle?'
      model.poses = poses.length === 3 ? poses.slice() : []
      model.tolerances = poses.length === 3 ? tolerances.slice() : []
      camera.trackBrush(model)
      info.querySelector('progress').outerHTML =
        swatch(model) + '<button id="again">Retry</button>'
      $('#again').onclick = () => set('intro')
      action.textContent = 'Save & use brush'
      action.disabled = true
    }
  }
  function click() {
    if (stage === 'intro') set('scan')
    else if (stage === 'pose') set('review')
    else if (stage === 'review') {
      player.plainBrush = model
      save()
      chime(659, 880, 1047)
      set('ready')
    } else if (stage === 'scan') set('scan')
  }
  function update() {
    if (stage === 'off' || stage === 'ready') return false
    if (stage === 'intro') return true
    const now = performance.now(),
      f = camera.observation
    if (stage === 'review') {
      if (f?.angle != null) action.disabled = false
      const side =
        f?.side == null ? 'Direction found' : names[f.side] + ' position'
      status.textContent =
        f?.angle != null
          ? side + ' · ' + (f.moving ? 'Moving' : 'Hold steady')
          : now - since > 4800
            ? 'No match yet · Retry or choose timer only'
            : 'Keep your face and brush in view'
      return true
    }
    const meter = info.querySelector('progress')
    if (now - lastGood > 500) {
      frames = []
      meter.value = 0
    }
    if (stage === 'scan' && now - since > 9000) {
      action.disabled = false
      action.textContent = 'Restart scan'
    }
    if (!f || f.time === lastTime || document.hidden || $('dialog').open)
      return true
    lastTime = f.time
    if (stage === 'scan') {
      $('.scan-lane').classList.toggle('matched', !!f.sample)
      if (!f.sample) {
        status.textContent =
          now - since > 4000
            ? 'Try more light or a plainer background'
            : 'Center the handle in the guide'
        return true
      }
      frames.push(f.sample)
      lastGood = now
      meter.value = frames.length / 32
      status.textContent =
        'Turn slowly · ' + Math.min(100, Math.floor(meter.value * 100)) + '%'
      if (frames.length >= 32) {
        model = fitBrush(frames)
        if (!model) {
          frames = frames.slice(-16)
          status.textContent = 'Keep the handle centered'
          return true
        }
        chime(660, 880)
        set('pose')
      }
    } else {
      if (now - since < 950) return true
      if (f.angle == null || camera.framing) {
        status.textContent =
          camera.effects === 'unavailable'
            ? 'Face guide unavailable · Use timer only'
            : camera.framing || 'Tilt the handle away from the camera'
        return true
      }
      if (poses.some((a) => angleError(f.angle, a) < 21)) {
        frames = []
        meter.value = 0
        status.textContent = 'Try a different handle angle'
        return true
      }
      lastGood = now
      frames.push(f)
      if (frames.length > 14) frames.shift()
      meter.value = frames.length / 14
      status.textContent = 'Hold that position…'
      const fit = frames.length === 14 ? fitPose(frames) : null
      if (frames.length === 14 && !fit)
        status.textContent = 'Keep the handle steady for a moment'
      if (fit) {
        if (poses.length === 0) tolerances = []
        tolerances.push(fit.tolerance)
        poses.push(fit.angle)
        chime(620, 880)
        set(poses.length === 3 ? 'review' : 'pose')
      }
    }
    return true
  }
  return {
    set,
    click,
    update,
    saved,
    get learning() {
      return !['ready', 'off'].includes(stage)
    },
  }
}
