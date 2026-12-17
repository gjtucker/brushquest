import {
  baseFor,
  completed,
  worldFor,
  locationOf,
  accessible,
  brushes,
  masks,
  dragonBrush,
  crystalTeeth,
} from './journey.js'

// Frozen v1 bit layout. The only inputs are game counters, inventory and
// route flags. Never serialize a child, a session or a device preference.
const ids = Array.from({ length: 18 }, (_, i) => i)
const choices = [...brushes.slice(0, 20), ...masks.slice(0, 181)]
const slots = ids.flatMap((id) =>
  Array.from(
    { length: Math.max(7, 3 + Math.floor(id / 2)) * 6 },
    (_, j) => baseFor(id, Math.floor(j / 6)) + (j % 6),
  ),
)
const invalid = () => {
  throw new Error('Incomplete or unsupported progress link')
}
function crc(bytes) {
  let n = 0xffff
  for (const byte of bytes) {
    n ^= byte << 8
    for (let i = 0; i < 8; i++)
      n = ((n << 1) ^ (n & 32768 ? 0x1021 : 0)) & 65535
  }
  return n
}
export const starsOf = (p) =>
  (p.carriedStars ?? 0) + p.history.reduce((s, h) => s + h.stars, 0)
export function pack(p) {
  const hasDragon = p.owned.includes('brush' + dragonBrush.id)
  const hasCrystal = p.owned.includes('teeth' + crystalTeeth.id)
  // V2 only when needed: append three bits and keep reading every V1 link.
  const version = hasDragon || hasCrystal ? 2 : 1
  const bytes = [version]
  let bit = 8
  function put(n, width) {
    if (!Number.isInteger(n) || n < 0 || n >= 2 ** width) invalid()
    for (let i = 0; i < width; i++, bit++)
      bytes[bit >> 3] |= ((n >> i) & 1) << (bit % 8)
  }
  put(p.coins, 32)
  put(starsOf(p), 32)
  put(p.mask ?? 255, 8)
  put(p.brush === dragonBrush.id && !hasDragon ? 0 : (p.brush ?? 0), 5)
  put(p.costume == null ? 31 : p.costume + 1, 5)
  put(locationOf(p.mapBase)?.id ?? 0, 5)
  put(p.lastStop ?? 65535, 16)
  for (let i = 0; i < 17; i++) put(+!!p.badges?.includes(i), 1)
  for (const id of ids) {
    put(+!!p.originalMaps?.includes(id), 1)
    put(
      p.routes?.[id] ??
        (locationOf(p.mapBase)?.id === id ? locationOf(p.mapBase).chapter : 0),
      4,
    )
    put(p.hunts?.[id] ?? 0, 4)
  }
  for (const it of choices) put(+p.owned.includes(it.type + it.id), 1)
  const done = completed(p)
  for (const n of slots) put(+done.has(n), 1)
  if (version === 2) {
    put(+hasDragon, 1)
    put(+hasCrystal, 1)
    put(+(hasCrystal && p.teeth === crystalTeeth.id), 1)
  }
  // Run-length encode empty bytes so a new adventure fits in a short message.
  const small = []
  for (let i = 0; i < bytes.length;) {
    const byte = bytes[i++]
    small.push(byte)
    if (!byte) {
      const start = i
      while (bytes[i] === 0 && i - start < 254) i++
      small.push(i - start + 1)
    }
  }
  const check = crc(small)
  small.push(check >> 8, check & 255)
  return btoa(String.fromCharCode(...small))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}
export function unpack(code) {
  if (!/^[a-zA-Z0-9_-]{8,512}$/.test(code)) invalid()
  const encoded = Array.from(
    atob(code.replaceAll('-', '+').replaceAll('_', '/')),
    (v) => v.charCodeAt(0),
  )
  const lo = encoded.pop(),
    hi = encoded.pop()
  const version = encoded[0]
  if (crc(encoded) !== ((hi << 8) | lo) || ![1, 2].includes(version)) invalid()
  const bytes = []
  for (let i = 0; i < encoded.length; i++) {
    if (encoded[i]) bytes.push(encoded[i])
    else {
      const size = encoded[++i]
      if (!size) invalid()
      for (let j = 0; j < size; j++) bytes.push(0)
    }
    if (bytes.length > 200) invalid()
  }
  let bit = 8
  function get(width) {
    if (bit + width > bytes.length * 8) invalid()
    let n = 0
    for (let i = 0; i < width; i++, bit++)
      n += ((bytes[bit >> 3] >> (bit % 8)) & 1) * 2 ** i
    return n
  }
  const p = {
    questVersion: 2,
    history: [],
    coins: get(32),
    carriedStars: get(32),
    owned: [],
    routes: {},
    hunts: {},
    originalMaps: [],
    badges: [],
  }
  const mask = get(8),
    brush = get(5),
    pal = get(5),
    world = get(5),
    last = get(16)
  if (
    (mask >= 181 && mask !== 255) ||
    brush >= (version === 2 ? 21 : 20) ||
    (pal > 24 && pal !== 31) ||
    world >= 18
  )
    invalid()
  if (mask !== 255) p.mask = mask
  p.brush = brush
  if (pal !== 31) p.costume = pal - 1
  for (let i = 0; i < 17; i++) if (get(1)) p.badges.push(i)
  for (const id of ids) {
    if (get(1)) p.originalMaps.push(id)
    p.routes[id] = get(4)
    p.hunts[id] = get(4)
    if (
      p.routes[id] >= worldFor(id, p).islands.length ||
      (p.hunts[id] > 7 && p.hunts[id] !== 15)
    )
      invalid()
  }
  p.mapBase = baseFor(world, p.routes[world])
  for (const it of choices) if (get(1)) p.owned.push(it.type + it.id)
  p.carriedStops = slots.filter(() => get(1))
  if (version === 2) {
    const dragon = get(1), crystal = get(1), equipped = get(1)
    if ((brush === dragonBrush.id && !dragon) || (equipped && !crystal)) invalid()
    if (dragon) p.owned.push('brush' + dragonBrush.id)
    if (crystal) p.owned.push('teeth' + crystalTeeth.id)
    if (equipped) p.teeth = crystalTeeth.id
  }
  if (Math.ceil(bit / 8) !== bytes.length) invalid()
  const done = completed(p)
  if (done.size !== p.carriedStops.length) invalid()
  if (last !== 65535) {
    if (!done.has(last)) invalid()
    p.lastStop = last
  }
  for (const id of ids)
    if (!accessible(done, baseFor(id, p.routes[id]), worldFor(id, p))) invalid()
  return p
}
export function exportLink(p, popup, back) {
  const url = location.origin + location.pathname + '#save=' + pack(p)
  popup(
    'Copy game progress',
    `<p>Open this link on another device to create a new player with the same map, gear, friends, badges, stars and coins.</p>
 <small>Anyone with the link can copy this snapshot. Names, dates, streaks, brushing logs and camera settings stay on this device. Future changes stay separate.</small>
 <input readonly aria-label="Progress link" id="passport">
 <button class="cta">Copy link</button>${navigator.share ? '<button class="secondary" id="device-share">Share link</button>' : ''}<button class="link">Back</button>`,
  )
  const box = document.querySelector('#passport'),
    button = document.querySelector('dialog .cta')
  const share = document.querySelector('#device-share')
  if (share)
    share.onclick = async () => {
      try {
        await navigator.share({ title: 'BrushQuest progress', url })
      } catch (e) {
        if (e.name !== 'AbortError') share.textContent = 'Use Copy link instead'
      }
    }
  box.value = url
  box.onclick = () => box.select()
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url)
      button.textContent = 'Link copied!'
    } catch {
      box.focus()
      box.select()
      button.textContent = 'Select and copy the link above'
    }
  }
  document.querySelector('dialog .link').onclick = back
}
