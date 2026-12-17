// The installed app uses its own map gestures. Leave normal Safari page
// magnification alone, and allow it in the home-screen app from Settings.
export function pageZoom(prefs) {
  const standalone = matchMedia('(display-mode: standalone)')
  const installed = () => standalone.matches || navigator.standalone === true
  const viewport = document.querySelector('meta[name="viewport"]')
  const original = viewport.content
  const locked = () => installed() && prefs.allowPageZoom !== true
  function apply() {
    const lock = locked()
    document.documentElement.classList.toggle('lock-page-zoom', lock)
    viewport.content = lock ? original + ', maximum-scale=1, user-scalable=no' : original
  }
  // Some mobile WebKit versions ignore the viewport lock. Suppress the native
  // gesture rather than cancelling touch events, which the map still needs.
  const stop = (event) => {
    if (locked() && event.cancelable) event.preventDefault()
  }
  document.addEventListener('gesturestart', stop, { capture: true, passive: false })
  document.addEventListener('gesturechange', stop, { capture: true, passive: false })
  standalone.addEventListener('change', apply)
  apply()
  return { installed, apply }
}
