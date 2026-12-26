import { dayKey } from './habits.js'

// Optional gifts for Snake Clash, a separate game on the same site. Pages of
// one site share browser storage, so a counter is all it takes. Only this app
// writes the counter. Snake Clash reads it and remembers what it has opened.
// It holds a random ID and a number: no names, dates or brushing records.
export const key = 'brushquest-gifts-v1'
export const perDay = 2
export function read(store) {
  try {
    const d = JSON.parse(store.getItem(key))
    return d && typeof d.id === 'string' && d.id && Number.isSafeInteger(d.earned) && d.earned >= 0
      ? { id: d.id, earned: d.earned }
      : null
  } catch {
    return null
  }
}
// Home-screen apps on an iPad or iPhone keep storage of their own, so the
// button to Snake Clash also carries the counter in its link.
export function link(store) {
  const d = read(store)
  return '../snakeclash/' + (d ? '#brush=' + d.id + '.' + d.earned : '')
}
function add(store) {
  const d = read(store) || {
    id: Math.random().toString(36).slice(2) + Date.now().toString(36),
    earned: 0,
  }
  d.earned++
  try {
    store.setItem(key, JSON.stringify(d))
    return true
  } catch {
    return false
  }
}
// The very first switch-on adds one gift, so a parent can see that it works.
export function connect(store, player, on) {
  if (on) player.snakeGifts = true
  else delete player.snakeGifts
  if (on && !read(store)) add(store)
}
// Call after the finished session is in the history. The daily goal is two
// brushes, so a third one brings nothing.
export function earn(store, player, now = Date.now()) {
  if (!player.snakeGifts) return false
  const today = player.history.filter((h) => dayKey(h.date) === dayKey(now))
  return today.length > 0 && today.length <= perDay && add(store)
}
