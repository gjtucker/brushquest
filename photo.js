import { camera } from './camera.js'
import { masks, owns, gear, gearArt } from './journey.js'

// Photos exist only in the open booth. The player explicitly chooses to download.
export function photoBooth({ player, gift, modal, popup, friendPath, chime }) {
  const brush = gear(player, 'brush')
  const sticker = new Image()
  sticker.className = 'sticker'
  sticker.alt = brush.name
  sticker.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      gearArt(brush).replace(
        '<svg ',
        '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="145" ',
      ),
    )
  let selected = gear(player, 'mask') ?? gift ?? masks[9]
  popup('Victory photo', '<div class="booth"></div>')
  modal.className = 'photo-window'
  const booth = modal.querySelector('.booth')
  let stream, timer
  function stop() {
    clearInterval(timer)
    stream?.close()
    stream = null
  }
  function dispose() {
    stop()
    booth.replaceChildren()
    window.removeEventListener('pagehide', dispose)
  }
  modal.addEventListener('close', dispose, { once: true })
  window.addEventListener('pagehide', dispose, { once: true })
  async function shoot() {
    booth.innerHTML = `<p>Hold up your toothbrush and smile!</p>
    <div class="mirror"><video muted playsinline></video><b class="ring" hidden></b><b class="shutter"></b></div>
    <p role="status">Waiting for the camera…</p>
    <select aria-label="Photo mask">${masks
      .filter((m) => owns(player, m))
      .map(
        (m) =>
          `<option value="${m.id}" ${selected === m ? 'selected' : ''}>${m.name}</option>`,
      )
      .join('')}</select>
    <button class="cta" disabled>Take photo</button>
    <small>Nothing is uploaded. Only Download photo saves a copy.</small>`
    const view = booth.querySelector('.mirror'),
      info = booth.querySelector('[role=status]'),
      select = booth.querySelector('select'),
      snap = booth.querySelector('button'),
      num = view.querySelector('.shutter')
    stream = camera(view)
    stream.timed = true
    view.append(sticker)
    const dress = () =>
      stream.mask('./mask' + selected.id + '.webp', selected.id)
    dress()
    if (player.costume >= 0 && player.costume != null)
      stream.costume(friendPath(player.costume))
    select.onchange = () => {
      selected = masks[+select.value]
      dress()
    }
    try {
      await Promise.all([stream.open(), sticker.decode()])
    } catch {
      if (!stream) return
      stop()
      booth.innerHTML =
        '<p>Camera unavailable. Check camera permission and try again. Your rewards are safe!</p><button class="secondary">Try again</button>'
      booth.querySelector('button').onclick = shoot
      return
    }
    if (!stream || !modal.open) return
    timer = setInterval(() => {
      info.textContent =
        stream.effects === 'loading'
          ? 'Getting your mask ready…'
          : stream.effects === 'unavailable'
            ? 'Masks unavailable. You can still take a photo.'
            : stream.hasFace
              ? 'Ready!'
              : 'Look at the camera to wear your mask.'
    }, 200)
    snap.disabled = false
    snap.onclick = () => {
      select.disabled = snap.disabled = true
      clearInterval(timer)
      info.textContent = 'Smile!'
      let n = 3
      num.textContent = n
      timer = setInterval(() => {
        if (--n > 0) {
          num.textContent = n
          chime(660)
          return
        }
        clearInterval(timer)
        if (!stream || !modal.open) return
        if (view.querySelector('video').readyState < 2) {
          stop()
          shoot()
          return
        }
        const picture = stream.photo(true)
        stop()
        const width = picture.width * 0.32,
          height = (width * 145) / 220
        picture
          .getContext('2d')
          .drawImage(
            sticker,
            picture.width - width,
            picture.height - height,
            width,
            height,
          )
        chime(880, 1100)
        booth.innerHTML =
          '<a class="cta" download="BrushQuest.png">Download photo</a><button class="secondary">Retake</button><small>Closing discards the preview.</small>'
        booth.prepend(picture)
        booth.querySelector('a').href = picture.toDataURL('image/png')
        booth.querySelector('button').onclick = shoot
      }, 1000)
    }
  }
  shoot()
}
