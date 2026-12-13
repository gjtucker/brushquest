// One score for a session: the world's treasure, ten pieces per zone.
// A zone is full after three quarters of its time, so a short pause, a
// change of grip or a moment out of the camera's view does not cost anything.
export const perZone = 10
export const most = 6 * perZone
export function collect(s, zone, dt, valid) {
  if (s.lastZone !== zone) {
    s.lastZone = zone
    s.loot = 0
    s.credit = 0
  }
  if (valid) s.credit += dt
  const each = (s.zoneMs * (s.tracking ? 0.75 : 0.95)) / perZone
  const count = Math.min(perZone, Math.floor(s.credit / each))
  if (count <= s.loot) return false
  s.collected += count - s.loot
  s.loot = count
  return true
}
// Old sessions were scored out of six stars. New ones keep a star count so
// lifetime totals, friends and badges carry on unchanged.
export const starsFor = (collected) => Math.round((collected * 6) / most)
