// Only the current map owns an atmosphere. CSS motion pauses behind dialogs,
// and no frame loop is needed while the map or tab is out of view.
const skies = [
  'mist',
  'sugar',
  'firefly',
  'snow',
  'cinder',
  'bubble',
  'sand',
  'meteor',
  'petal',
  'leaf',
  'mist',
  'glint',
  'steam',
  'firefly',
  'leaf',
  'sugar',
  'sand',
  'rain',
]
export function daylight(hour) {
  return hour < 6 || hour >= 20
    ? 'night'
    : hour < 9
      ? 'dawn'
      : hour < 17
        ? 'day'
        : 'sunset'
}
export function atmosphere(id) {
  const weather = skies[id]
  const swimmers = id === 5
  const birds = [0, 2, 3, 6, 8, 9, 10, 13, 14, 15, 16, 17].includes(id)
  const flock =
    swimmers || birds
      ? Array.from(
          { length: 3 },
          (_, i) =>
            `<b class="${swimmers ? 'fish' : 'bird'}" style="--i:${i}"></b>`,
        ).join('')
      : ''
  const drops = Array.from(
    { length: ['mist', 'steam', 'meteor'].includes(weather) ? 5 : 18 },
    (_, i) =>
      `<i style="left:${(i * 37 + id * 13) % 100}%;top:${(i * 71 + id * 7) % 100}%;--d:${(i % 5) * 0.19 + 0.75};--offset:-${(i * 3.37) % 17}s;--size:${3 + (i % 5)}px"></i>`,
  ).join('')
  return `<div class="skies ${weather}" aria-hidden="true">${drops}${flock}</div>`
}
export function skyClock(el) {
  function refresh() {
    el.dataset.light = daylight(new Date().getHours())
  }
  refresh()
  const t = setInterval(refresh, 60000)
  return () => clearInterval(t)
}
