// Research baseline. Given mouth coordinates in raw video pixels, look
// for two contrasting edges of a shaft leaving the mouth. This estimates
// the projected direction only. It has no access to roll or depth.
export function shaftDirection(data, w, h, mouth, faceWidth) {
  function index(x, y) {
    const i = Math.round(x),
      j = Math.round(y)
    return i < 0 || j < 0 || i >= w || j >= h ? -1 : 4 * (i + w * j)
  }
  function distance(a, b) {
    return Math.max(
      Math.abs(data[a] - data[b]),
      Math.abs(data[a + 1] - data[b + 1]),
      Math.abs(data[a + 2] - data[b + 2]),
    )
  }
  let best = null
  for (let angle = -30; angle <= 210; angle += 3) {
    const u = Math.cos((angle * Math.PI) / 180),
      v = Math.sin((angle * Math.PI) / 180)
    for (const width of [0.043, 0.074, 0.113]) {
      let strength = 0,
        count = 0
      for (let k = 0; k < 14; k++) {
        const step = faceWidth * (0.091 + 0.029 * k)
        const x = mouth.x + step * u,
          y = mouth.y + step * v,
          d = width * faceWidth
        const mid = index(x, y),
          left = index(x - v * d, y + u * d),
          right = index(x + v * d, y - u * d)
        if (mid < 0 || left < 0 || right < 0) break
        const contrast = Math.min(distance(mid, left), distance(mid, right))
        if (contrast < 36) continue
        count++
        strength += Math.min(contrast, 125) - 0.28 * distance(left, right)
      }
      if (count >= 8 && strength > 610 && (!best || strength > best.strength))
        best = { angle, strength }
    }
  }
  return best?.angle ?? null
}
export function angleError(estimate, target) {
  return Math.abs(((estimate - target + 540) % 360) - 180)
}
