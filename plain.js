// All image coordinates are unmirrored. Distances during the upright scan are
// fractions of the guide length. During brushing they are in face widths.
import { angleError } from './axis.js'
const radians = Math.PI / 180
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)]
const delta = (d, i, j) =>
  Math.max(
    Math.abs(d[i] - d[j]),
    Math.abs(d[i + 1] - d[j + 1]),
    Math.abs(d[i + 2] - d[j + 2]),
  )
export const guideLength = (w, h) => Math.min(h * 0.76, w * 0.94)

// Fit the cross-sections of an upright shaft to paired contrast edges, allowing
// horizontal drift and a little lean. Never retain a frame or a background patch.
export function sampleBrush(d, w, h) {
  const length = guideLength(w, h)
  const rows = []
  for (let i = 0; i < 18; i++) {
    const y = Math.round(h / 2 + length * (i * 0.028 - 0.3))
    const row = []
    const radius = Math.ceil(length * 0.087)
    for (
      let x = Math.round(w / 2) - radius;
      x <= Math.round(w / 2) + radius;
      x++
    ) {
      const k = 4 * (y * w + x)
      let a = 0,
        b = 0
      for (let n = 1; n <= Math.ceil(length * 0.088); n++) {
        if (!a && delta(d, k, k - n * 4) > 42) a = n
        if (!b && delta(d, k, k + n * 4) > 42) b = n
        if (a && b) break
      }
      if (!a || !b || Math.abs(a - b) > Math.max(2, (a + b) * 0.32)) continue
      const diameter = a + b - 1
      if (diameter < length * 0.018 || diameter > length * 0.155) continue
      const l = k - (a + 1) * 4,
        r = k + (b + 1) * 4
      const contrast = Math.min(delta(d, k, l), delta(d, k, r))
      if (contrast < 43) continue
      row.push({
        x,
        k,
        diameter,
        quality:
          Math.min(1, contrast / 105) -
          Math.abs(a - b) * 0.035 -
          Math.min(100, delta(d, l, r)) * 0.002,
      })
    }
    rows.push(row)
  }
  let best = 0,
    fit
  for (let dx = -0.055; dx <= 0.056; dx += 0.011)
    for (let slope = -0.15; slope <= 0.151; slope += 0.05) {
      let score = 0
      const points = []
      for (let i = 0; i < rows.length; i++) {
        let high = 0.18,
          candidate
        for (const p of rows[i]) {
          const loss =
            Math.abs(p.x - w / 2 - length * (dx + slope * (i * 0.028 - 0.3))) /
            length
          const q = p.quality - loss * 15
          if (q > high) {
            high = q
            candidate = p
          }
        }
        if (candidate) {
          score += high
          points.push({ ...candidate, band: Math.floor(i / 6) })
        }
      }
      if (score > best) {
        best = score
        fit = points
      }
    }
  if (best < 5 || fit.length < 11) return null
  const bands = [0, 1, 2].map((band) => {
    const a = fit.filter((p) => p.band === band)
    if (a.length < 2) return null
    return {
      ratio: median(a.map((p) => p.diameter)) / length,
      rgb: [0, 1, 2].map((c) => median(a.map((p) => d[p.k + c]))),
    }
  })
  return bands[0] && bands[2] ? bands : null
}
const difference = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))
export function fitBrush(frames) {
  const samples = frames.filter(Boolean)
  if (samples.length < 12) return null
  const sections = []
  for (let b = 0; b < 3; b++) {
    const band = samples.map((row) => row[b]).filter(Boolean)
    if (band.length < samples.length * 0.55) return null
    const width = median(band.map((a) => a.ratio))
    const stable = band.filter((a) => Math.abs(a.ratio - width) < width * 0.46)
    if (stable.length < band.length * 0.65) return null
    const rgb = stable.map((a) => a.rgb)
    const center = [0, 1, 2].map((c) => median(rgb.map((a) => a[c])))
    const near = rgb.filter((a) => difference(a, center) < 58)
    if (near.length < rgb.length * 0.54) return null
    sections.push({
      radius: Math.round(width * 5000) / 10000,
      rgb: [0, 1, 2].map((c) => median(near.map((a) => a[c]))),
    })
  }
  return { version: 1, sections }
}
export function validBrush(model) {
  return (
    model?.version === 1 &&
    Array.isArray(model.sections) &&
    model.sections.length === 3 &&
    model.sections.every(
      (s) =>
        s?.radius >= 0.008 &&
        s.radius <= 0.08 &&
        Array.isArray(s.rgb) &&
        s.rgb.length === 3 &&
        s.rgb.every((c) => Number.isInteger(c) && c >= 0 && c <= 255),
    )
  )
}

// Search rays near the mouth. Score a tapered tube projected onto the image
// against its learned colors and widths. Allow lateral mouth-estimation error.
// A hand is soft evidence only. It cannot make a missing brush appear.
export function locateBrush(data, w, h, mouth, size, model, hand = null) {
  if (!validBrush(model) || !(size >= 38 && size < w * 0.95)) return null
  // Match the profile under a warm lamp. Estimate the color cast from
  // highlights sampled sparsely across the image.
  let red = 0,
    green = 0,
    blue = 0,
    noise = 0,
    n = 0
  for (let i = 0; i < data.length - 4; i += 68) {
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2]
    // Estimate color noise independently of changes in brightness.
    noise += Math.abs(r - g - (data[i + 4] - data[i + 5]))
    n++
    if (g < 65 || Math.min(r, g, b) < Math.max(r, g, b) * 0.32) continue
    const weight = g * g * g
    red += r * weight
    green += g * weight
    blue += b * weight
  }
  const warm =
    noise > 2.5 * n && green > 0 && red > green * 1.12 && green > blue * 1.1
  const kr = warm ? Math.max(0.72, green / red) : 1
  const kb = warm ? Math.min(1.55, green / blue) : 1
  const sections = model.sections
  const scores = []
  let best = null
  for (let angle = -42; angle <= 222; angle += 4) {
    const u = Math.cos(angle * radians),
      v = Math.sin(angle * radians)
    let strongest = 0
    const grip =
      hand && ((hand.x - mouth.x) * u + (hand.y - mouth.y) * v) / size
    const off =
      hand && Math.abs((hand.x - mouth.x) * v - (hand.y - mouth.y) * u) / size
    const handWeight =
      hand && grip > 0.2 && grip < 1.35 ? Math.max(-0.06, 0.09 - 0.5 * off) : 0
    for (let j = -4; j <= 4; j++) {
      const shift = j * size * 0.03
      const x0 = mouth.x - v * shift,
        y0 = mouth.y + u * shift
      for (const scale of [0.92, 1.55]) {
        let sum = 0,
          hits = 0,
          early = 0,
          late = 0
        for (let i = 0; i < 15; i++) {
          const t = (0.078 + i * 0.03) * size
          const x = x0 + u * t,
            y = y0 + v * t
          const band = i < 5 ? 0 : i < 10 ? 1 : 2
          const distance = Math.max(
            2.6,
            size * Math.max(0.027, sections[band].radius) * scale * 1.8,
          )
          if (
            x < distance + 1 ||
            x > w - 2 - distance ||
            y < distance + 1 ||
            y > h - 2 - distance
          )
            continue
          const k = 4 * (Math.round(x) + w * Math.round(y))
          const l =
            4 *
            (Math.round(x - v * distance) + w * Math.round(y + u * distance))
          const r =
            4 *
            (Math.round(x + v * distance) + w * Math.round(y - u * distance))
          const contrast = Math.min(delta(data, k, l), delta(data, k, r))
          if (contrast < 26) continue
          let error = 255
          for (let b = 0; b < 3; b++) {
            const c = sections[b].rgb
            const red = data[k] * kr - c[0],
              green = data[k + 1] - c[1],
              blue = data[k + 2] * kb - c[2]
            const exposure = warm
              ? Math.max(
                  -0.66,
                  Math.min(
                    0.5,
                    (red + green + blue) / Math.max(150, c[0] + c[1] + c[2]),
                  ),
                )
              : 0
            const light = warm
              ? (exposure * (c[0] + c[1] + c[2])) / 3
              : Math.max(-80, Math.min(64, (red + green + blue) / 3))
            const lightOffset = warm ? 0 : light
            error = Math.min(
              error,
              Math.max(
                Math.abs(red - c[0] * exposure - lightOffset),
                Math.abs(green - c[1] * exposure - lightOffset),
                Math.abs(blue - c[2] * exposure - lightOffset),
              ) +
                Math.abs(light) * (warm ? 0.2 : 0.24) +
                Math.abs(b - band) * 4,
            )
          }
          if (error > 48) continue
          hits++
          if (i < 6) early++
          if (i >= 7) late++
          sum += Math.min(1, contrast / 78) * (1 - error / 94)
        }
        if (hits < 6 || early < 2 || late < 1) continue
        const score = sum / 15 + handWeight - Math.abs(j) * 0.014
        strongest = Math.max(strongest, score)
        if (!best || score > best.score)
          best = { angle, score, x: x0, y: y0, u, v, shift: shift / size, hits }
      }
    }
    scores.push(strongest)
  }
  if (!best || best.score < 0.265) return null
  const rival = Math.max(
    ...scores.filter((_, i) => angleError(-42 + 4 * i, best.angle) > 30),
  )
  if (rival > best.score * 0.83) return null
  // Average neighboring directions in the same peak. The estimate moves
  // smoothly between grid angles, without blending in a competing handle.
  let sum = 0,
    weight = 0
  scores.forEach((score, i) => {
    const a = -42 + i * 4
    if (Math.abs(a - best.angle) > 20) return
    const influence = Math.max(0, score - best.score * 0.56) ** 2
    sum += a * influence
    weight += influence
  })
  const angle = sum / weight
  const u = Math.cos(angle * radians),
    v = Math.sin(angle * radians)
  return {
    ...best,
    angle,
    u,
    v,
    x: mouth.x - v * best.shift * size,
    y: mouth.y + u * best.shift * size,
  }
}
// A calibrated pose needs a tight cluster. Exclude brief transients as the
// brush settles and use the spread to limit how far we extrapolate a side.
export function fitPose(samples) {
  if (samples.length < 8) return null
  const pivot = samples[0].angle
  const angles = samples.map(
    (s) => pivot + ((s.angle - pivot + 540) % 360) - 180,
  )
  if (angles.some((a) => !Number.isFinite(a))) return null
  const angle = median(angles)
  const errors = angles.map((a) => angleError(a, angle))
  if (errors.filter((d) => d < 14).length < samples.length * 0.78) return null
  const spread = median(errors)
  if (spread > 7) return null
  return { angle, tolerance: Math.min(28, 16 + spread * 2) }
}
export function stablePose(samples) {
  return fitPose(samples)?.angle ?? null
}
export function brushSide(angle, poses, limits) {
  if (!Array.isArray(poses) || poses.length !== 3) return null
  const ranked = poses
    .map((a, i) => ({ i, error: angleError(angle, a) }))
    .sort((a, b) => a.error - b.error)
  const limit = Math.min(28, limits?.[ranked[0].i] ?? 28)
  return ranked[0].error <= limit && ranked[1].error - ranked[0].error >= 12
    ? ranked[0].i
    : null
}
// Distinguish movement from a static match or an isolated jump. Do not bridge
// detection gaps. The hand, when present, is relative to the moving face.
export function followBrush() {
  let history = [],
    moving = -Infinity
  return (p, time) => {
    const last = history.at(-1)
    if (
      !p ||
      !last ||
      time - last.time > 225 ||
      angleError(last.angle, p.angle) > 31
    ) {
      history = []
      moving = -Infinity
    }
    if (!p) return false
    history = history.filter((s) => time - s.time < 370)
    history.push({ ...p, time })
    if (history.length >= 4) {
      const first = history[0]
      const changes = history.filter(
        (s) =>
          angleError(s.angle, first.angle) >= 7 ||
          Math.abs(s.shift - first.shift) > 0.04 ||
          (s.hand &&
            first.hand &&
            Math.hypot(s.hand.x - first.hand.x, s.hand.y - first.hand.y) >
              0.05),
      )
      if (changes.length >= 2) moving = time
    }
    return time - moving < 240
  }
}
