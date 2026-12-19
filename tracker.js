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
  const red = new Uint8Array(n),
    green = new Uint8Array(n),
    blue = new Uint8Array(n),
    histogram = new Uint32Array(256)
  return (pixels) => {
    // Evening rooms give a noisy, orange picture. Average each pixel with
    // its neighbours, then rescale the channels so the brightest surfaces
    // (walls, teeth, eye whites) come out neutral and well exposed.
    histogram.fill(0)
    // Separable box blur. The queue can hold the horizontal sums until
    // the component search needs it, so no new per-frame buffers.
    for (let c = 0; c < 3; c++) {
      const channel = c === 0 ? red : c === 1 ? green : blue
      for (let row = 0; row < n; row += w) {
        for (let i = row; i < row + w; i++) {
          const k = i * 4 + c
          queue[i] =
            pixels[k] +
            (i > row ? pixels[k - 4] : 0) +
            (i < row + w - 1 ? pixels[k + 4] : 0)
        }
      }
      for (let row = 0; row < n; row += w) {
        const rows = row === 0 || row === n - w ? 2 : 3
        for (let i = row; i < row + w; i++) {
          const columns = i === row || i === row + w - 1 ? 2 : 3
          channel[i] =
            (queue[i] +
              (row ? queue[i - w] : 0) +
              (row < n - w ? queue[i + w] : 0)) /
            (rows * columns)
        }
      }
    }
    for (let i = 0; i < n; i++)
      histogram[(red[i] * 77 + green[i] * 150 + blue[i] * 29) >> 8]++
    let level = 255
    for (let seen = 0; level > 40 && seen < n * 0.06; level--)
      seen += histogram[level]
    // Strongly coloured things, such as the cap itself, say nothing about
    // the lamp, so only fairly neutral bright pixels vote.
    let r = 0,
      g = 0,
      b = 0,
      votes = 0
    for (let i = 0; i < n; i++) {
      const lo = Math.min(red[i], green[i], blue[i]),
        hi = Math.max(red[i], green[i], blue[i])
      if (hi < level || lo < hi * 0.3) continue
      r += red[i]
      g += green[i]
      b += blue[i]
      votes++
    }
    let kr = 1,
      kb = 1
    const kg = Math.max(1, Math.min(2.25, 152 / level))
    if (votes > n * 0.01) {
      // Only ever cool a warm picture, and limit the correction so a
      // coloured wall is not mistaken for a lamp.
      kr = Math.max(0.62, Math.min(1, g / r))
      kb = Math.max(1, Math.min(1.9, g / b))
    }
    kr *= kg
    kb *= kg
    // Smoothing costs the smallest dots their colour, so use it only as far
    // as the picture is actually grainy.
    let grain = 0
    for (let i = 0; i < n; i += 3)
      grain += Math.abs(pixels[4 * i + 1] - green[i])
    const smooth = Math.max(0, Math.min(1, ((3 * grain) / n - 2.5) / 4)),
      sharp = 1 - smooth
    for (let i = 0; i < n; i++)
      map[i] = color(
        (pixels[4 * i] * sharp + red[i] * smooth) * kr,
        (pixels[4 * i + 1] * sharp + green[i] * smooth) * kg,
        (pixels[4 * i + 2] * sharp + blue[i] * smooth) * kb,
      )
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
    let colors = 0
    let best = null,
      score = 0
    const candidates = dots.sort((a, b) => b.radius - a.radius).slice(0, 90)
    for (const a of candidates) {
      for (const b of candidates) {
        if (b.c <= a.c) continue
        const r = Math.max(a.radius, b.radius),
          dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (
          r < 1.25 ||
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
          colors = new Set(cluster.map((p) => p.c)).size
          best = {
            x: cluster.reduce((v, p) => v + p.x, 0) / cluster.length,
            y: cluster.reduce((v, p) => v + p.y, 0) / cluster.length,
            r,
          }
        }
      }
    }
    // The visible dots often sit along just one edge as the handle rotates.
    // Recenter on the surrounding red shell, staying local to the dot cluster.
    if (best) {
      const { x, y, r } = best
      const reach = 4.5 * r
      let sx = 0,
        sy = 0,
        n = 0,
        redness = 0
      for (
        let j = Math.max(0, Math.floor(y - reach));
        j <= Math.min(h - 1, y + reach);
        j++
      )
        for (
          let i = Math.max(0, Math.floor(x - reach));
          i <= Math.min(w - 1, x + reach);
          i++
        ) {
          if (
            map[j * w + i] !== 1 ||
            (i - x) ** 2 + (j - y) ** 2 > reach * reach
          )
            continue
          const k = 4 * (j * w + i)
          redness +=
            1 - Math.max(pixels[k + 1], pixels[k + 2]) / Math.max(1, pixels[k])
          sx += i
          sy += j
          n++
        }
      // Reject low-saturation skin, lips and clothing exposed by the gain.
      if (redness < n * 0.5 || (colors < 3 && redness < n * 0.62)) return null
      if (n) {
        best.x = sx / n
        best.y = sy / n
      }
    }
    return best
  }
}
