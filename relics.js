import { worldFor } from './journey.js'

// An optional, one-time scavenger hunt in each world. It never records a
// brushing session, clears a stop or changes the streak.
export function quest(player, id) {
  const size = worldFor(id, player).islands.length
  const islands =
    size === 3
      ? [0, 1, 2]
      : [
          0,
          1 + (id % 2),
          3 + (id % (player.originalMaps?.includes(id) ? 3 : size - 3)),
        ]
  const state = player.hunts?.[id] || 0
  const count = islands.filter((_, i) => state & (1 << i)).length
  return {
    islands,
    count,
    claimed: !!(state & 8),
    found: (c) => islands.includes(c) && !!(state & (1 << islands.indexOf(c))),
  }
}
export function discover(player, id, chapter) {
  const q = quest(player, id)
  if (!q.islands.includes(chapter) || q.found(chapter)) return false
  player.hunts ??= {}
  player.hunts[id] = (player.hunts[id] || 0) | (1 << q.islands.indexOf(chapter))
  return true
}
export const bounty = 15
export function claim(player, id) {
  const q = quest(player, id)
  if (q.claimed || q.count !== 3) return false
  player.coins += bounty
  player.hunts[id] |= 8
  return true
}
