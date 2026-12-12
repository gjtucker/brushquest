import { completed, worldSize, stops } from './journey.js'
export function dayKey(date) {
  const d = new Date(date)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const duration = (p) =>
  [20, 25, 30].includes(p.seconds) ? p.seconds : 20
export function clock(n) {
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}
export function daysFor(p) {
  const days = new Map()
  for (const h of p.history) {
    const key = dayKey(h.date)
    days.set(key, (days.get(key) || 0) + 1)
  }
  for (const [key, n] of Object.entries(p.offline || {}))
    if (n > 0) days.set(key, (days.get(key) || 0) + n)
  return days
}
export function streak(p, now = new Date()) {
  const days = daysFor(p)
  const d = new Date(now)
  let n = 0
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1)
  while (days.has(dayKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
// Parent-entered sessions never create activity measurements, prizes or visits.
export function adjust(p, start, end, count, now = new Date()) {
  const d = new Date(start + 'T12:00:00')
  if (
    !Number.isFinite(+d) ||
    dayKey(d) !== start ||
    end < start ||
    end > dayKey(now) ||
    dayKey(end + 'T12:00:00') !== end ||
    ![0, 1, 2].includes(count)
  )
    return false
  p.offline ??= {}
  while (dayKey(d) <= end) {
    if (count) p.offline[dayKey(d)] = count
    else delete p.offline[dayKey(d)]
    d.setDate(d.getDate() + 1)
  }
  return true
}
export function achievements(p) {
  const sessions = p.history.length
  const days = daysFor(p)
  const done = [...completed(p)]
  const chain = streak(p)
  const explored = new Set(done.map((n) => Math.floor(n / worldSize))).size
  const full = p.history.filter((h) => h.stars === 6).length
  const chests = done.filter((n) => n % stops === stops - 1).length
  const twins = [...days.values()].filter((x) => x >= 2).length
  const rows = [
    ['First steps', 'Finish a session', sessions, 1, 0],
    ['All stars', 'Earn all six stars in a session', full, 1, 1],
    ['Double shine', 'Brush twice in a day', twins, 1, 2],
    ['Globetrotter', 'Visit three worlds', explored, 3, 3],
    ['Treasure hunter', 'Open three chests', chests, 3, 4],
    ['Collector', 'Own five new items', p.owned.length, 5, 5],
    ['Trailblazer', 'Clear 30 stops', done.length, 30, 6],
    ['World tour', 'Visit 18 worlds', explored, 18, 7],
    ['Shining legend', 'Complete a year of adventures', done.length, 730, 8],
    ...[3, 7, 14, 30, 60, 100, 180, 365].map((goal, i) => [
      goal + ' day streak',
      'Brush on consecutive days',
      chain,
      goal,
      i + 9,
    ]),
  ]
  return rows.map(([name, detail, value, goal, id]) => ({
    name,
    detail,
    value,
    goal,
    id,
    earned: value >= goal || p.badges?.includes(id),
  }))
}
export function award(p) {
  p.badges ??= []
  const fresh = achievements(p).filter(
    (a) => a.earned && !p.badges.includes(a.id),
  )
  p.badges.push(...fresh.map((a) => a.id))
  return fresh
}
