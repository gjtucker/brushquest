// All levels use the same star rules. Each adds a separate 24-item challenge.
export const objectives = [
  'Find four pearls per zone with steady brushing.',
  'Collect a gem on each surface and a bonus for all three.',
  'Build four streaks of gentle strokes in every zone.',
]
export function collect(s, zone, phase, elapsed, dt, valid) {
  if (s.lastZone !== zone) {
    s.lastZone = zone
    s.loot = 0
    s.times = [0, 0, 0]
    s.combo = 0
    s.idle = 0
  }
  if (valid) {
    s.times[phase] += dt
    s.combo += dt
    s.idle = 0
  } else {
    s.idle += dt
    if (s.idle > 850) s.combo = 0
  }
  let count = s.loot
  if (s.game === 0) {
    count = Math.min(
      4,
      Math.floor(
        s.times.reduce((n, t) => n + t, 0) / (s.tracking ? 2000 : 4600),
      ),
    )
  } else if (s.game === 1) {
    count = s.times.filter(
      (ms, i) => ms >= (s.tracking ? 1500 : [6000, 5000, 3500][i]),
    ).length
    if (count === 3 && elapsed >= 18000) count++
  } else if (s.combo >= (s.tracking ? 2600 : 4600)) {
    count = Math.min(4, count + 1)
    s.combo = 0
  }
  if (count <= s.loot) return false
  s.collected += count - s.loot
  s.loot = count
  return true
}
