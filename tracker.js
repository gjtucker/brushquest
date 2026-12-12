// Classify saturated marker colors. Skin tones usually have a larger green/blue gap.
function color(r, g, b) {
  if (r > 85 && r > g * 1.42 && r > b * 1.26 && g - b < r * 0.24) return 1
  if (g > 75 && g > b * 1.6 && r > b * 1.55 && r > g * 0.75) return 2
  if (g > 60 && g > r * 1.35 && g > b * 1.17) return 3
  if (b > 85 && b > r * 1.38 && g > r * 1.25 && b > g * 1.04) return 4
  if (b > 65 && b > g * 1.23 && b > r * 1.1 && r > g * 1.06) return 5
  return 0
}

export function markerDetector(w, h) {
  const n = w * h,
    map = new Uint8Array(n),
    queue = new Int32Array(n)
  const offsets = [1, -1, w, -w]
  return (pixels) => {
    for (let i = 0; i < n; i++)
      map[i] = color(pixels[4 * i], pixels[4 * i + 1], pixels[4 * i + 2])
    // Find compact colored dots, excluding large regions such as clothes.
    const dots = []
    for (let i = 0; i < n; i++) {
      const c = map[i]
      if (c < 2) continue
      let size = 1,
        x = 0,
        y = 0,
        lo = w,
        hi = 0,
        top = h,
        bottom = 0
      map[i] = 0
      queue[0] = i
      for (let j = 0; j < size; j++) {
        const p = queue[j],
          a = p % w,
          b = Math.floor(p / w)
        x += a
        y += b
        lo = Math.min(lo, a)
        hi = Math.max(hi, a)
        top = Math.min(top, b)
        bottom = Math.max(bottom, b)
        for (const d of offsets) {
          if ((a === 0 && d === -1) || (a === w - 1 && d === 1)) continue
          if (map[p + d] === c) {
            map[p + d] = 0
            queue[size++] = p + d
          }
        }
      }
      if (
        size < 3 ||
        size > n * 0.02 ||
        (hi - lo + 1) * (bottom - top + 1) > size * 2.7
      )
        continue
      const radius = Math.sqrt(size / Math.PI)
      if (Math.max(hi - lo, bottom - top) > radius * 4) continue
      dots.push({ x: x / size, y: y / size, c, radius })
    }
    // Require different colors sitting on a field of red. Bound pairing work.
    let best = null,
      score = 0
    const candidates = dots.sort((a, b) => b.radius - a.radius).slice(0, 90)
    for (const a of candidates) {
      for (const b of candidates) {
        if (b.c <= a.c) continue
        const r = Math.max(a.radius, b.radius),
          dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (
          dist < 1.6 * r ||
          dist > 7 * r ||
          Math.min(a.radius, b.radius) < r * 0.38
        )
          continue
        const x = (a.x + b.x) / 2,
          y = (a.y + b.y) / 2
        let red = 0
        for (let dx = -4; dx <= 4; dx++)
          for (let dy = -4; dy <= 4; dy++) {
            const xx = Math.round(x + dx * r * 0.65),
              yy = Math.round(y + dy * r * 0.65)
            if (xx >= 0 && xx < w && map[yy * w + xx] === 1) red++
          }
        if (red < 22) continue
        const cluster = candidates.filter(
          (p) =>
            Math.hypot(x - p.x, y - p.y) < 5 * r &&
            p.radius > 0.35 * r &&
            p.radius < 2 * r,
        )
        const s = red * r * Math.min(cluster.length, 6)
        if (s > score) {
          score = s
          best = {
            x: cluster.reduce((v, p) => v + p.x, 0) / cluster.length,
            y: cluster.reduce((v, p) => v + p.y, 0) / cluster.length,
            r,
          }
        }
      }
    }
    return best
  }
}
