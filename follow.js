// Brushing is slow and continuous, so readings are tracked over time instead
// of trusted one frame at a time. Positions are in pixels of the analysis
// frame; `unit` is the face width in the same pixels.

// One Euro filter: steady when still, quick to follow real movement.
export function steady(minCutoff = 1.4, beta = 0.035) {
  let last, time, slope = 0
  const alpha = (cutoff, dt) => 1 / (1 + 1 / (2 * Math.PI * cutoff * dt))
  return (value, now) => {
    if (last == null || now - time > 600 || now <= time) {
      last = value
      time = now
      slope = 0
      return value
    }
    const dt = (now - time) / 1000
    const rate = (value - last) / dt
    slope += alpha(1, dt) * (rate - slope)
    last += alpha(minCutoff + beta * Math.abs(slope), dt) * (value - last)
    time = now
    return last
  }
}
// Smooth every numeric field of a reading, such as face landmarks.
export function steadyFields(...options) {
  const filters = {}
  return (reading, now) => {
    const out = {}
    for (const key in reading)
      out[key] =
        typeof reading[key] === 'number'
          ? (filters[key] ??= steady(...options))(reading[key], now)
          : reading[key]
    return out
  }
}

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

// Follows the brush from two cues: the dotted cap, which is exact but often
// hidden, and the fist from body pose, which is rough but nearly always
// there. While both are seen it learns where the cap sits relative to the
// fist, then uses the fist alone when the dots turn away.
export function brushTrack() {
  let x = steady(),
    y = steady(),
    position = null,
    seen = -Infinity,
    source = null,
    offset = null,
    stray = null,
    strays = 0,
    previous = null,
    pace = 0,
    moved = -Infinity
  function lose() {
    x = steady()
    y = steady()
    position = previous = source = null
    pace = 0
  }
  return {
    // cap: {x, y, r} or null. hand: {x, y} or null. Returns the track.
    update(now, cap, hand, unit) {
      if (position && now - seen > 450) lose()
      let reading = null,
        from = null
      if (cap) {
        // A cap far from the fist, or one that jumps across the frame, is
        // probably something else in the room. Believe it only if it stays.
        const jump =
          (hand && far(cap, hand) > 1.5 * unit) ||
          (position && now - seen < 400 && far(cap, position) > 0.9 * unit)
        if (!jump) strays = 0
        else if (stray && far(cap, stray) < 0.35 * unit) strays++
        else strays = 1
        stray = jump ? cap : null
        if (!jump || strays >= 4) {
          if (jump) lose()
          reading = cap
          from = 'cap'
          if (hand) {
            const k = offset ? 0.25 : 1
            offset = {
              x: (offset?.x ?? 0) * (1 - k) + (cap.x - hand.x) * k,
              y: (offset?.y ?? 0) * (1 - k) + (cap.y - hand.y) * k,
            }
          }
        }
      }
      if (!reading && hand) {
        reading = {
          x: hand.x + (offset?.x ?? 0),
          y: hand.y + (offset?.y ?? 0),
          r: cap?.r ?? position?.r ?? unit * 0.03,
        }
        from = 'hand'
      }
      if (!reading) return this.state(now)
      const next = {
        x: x(reading.x, now),
        y: y(reading.y, now),
        r: reading.r,
      }
      // Pace in face widths per second, from smoothed positions of one cue
      // so that switching cues is never counted as a stroke.
      if (previous && previous.from === from && now - previous.time < 420) {
        const dt = (now - previous.time) / 1000
        const speed = far(next, previous) / unit / dt
        pace += Math.min(1, dt / 0.22) * (Math.min(speed, 3) - pace)
        const least = from === 'cap' ? 0.2 : 0.25
        if (pace > least && speed < 9) moved = now
      } else pace *= 0.5
      previous = { ...next, from, time: now }
      position = next
      source = from
      seen = now
      return this.state(now)
    },
    state(now) {
      const visible = !!position && now - seen < 330
      return {
        position: visible ? position : null,
        source: visible ? source : null,
        moving: visible && now - moved < 360,
        pace,
      }
    },
  }
}
