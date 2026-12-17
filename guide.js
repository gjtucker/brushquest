export function guide(host, read, level = 0) {
  let stop,
    closed = false
  function still() {
    const img = document.createElement('img')
    img.alt = 'Brushing position'
    function refresh() {
      const state = read()
      if (!state || closed) return
      if (state.report) {
        host.hidden = true
        return
      }
      const url =
        './guide/' +
        ((host.skin?.dragon ? 6 : (host.skin?.id ?? 0)) * 18 + state.zone * 3 + state.surface) +
        '.webp'
      if (img.getAttribute('src') !== url) img.src = url
      if (host.teeth) host.classList.add('crystal-still')
    }
    refresh()
    host.replaceChildren(img)
    const timer = setInterval(refresh, 250)
    return () => clearInterval(timer)
  }
  import('./mouth.js')
    .then(({ mount }) => {
      if (!closed) stop = mount(host, read, level)
    })
    .catch(() => {
      if (!closed) stop = still()
    })
  return () => {
    closed = true
    stop?.()
  }
}
