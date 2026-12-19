import { art, chestArt, burst, center, reduced, sparks } from './magic.js'
import { gearArt } from './journey.js'
import './treasure.css'

// Presentation only. The reward has already been saved, even if the reveal
// is skipped, the tab closes or the device prefers reduced motion.
export function reveal(box, color, coins, gift, bonus, fx) {
  if (reduced()) {
    fx('victory')
    return
  }
  const [x, y] = center(box)
  const scene = document.createElement('dialog')
  scene.className = 'jackpot'
  const coin = art('drop', 10)
  const title = gift ? gift.name : bonus ? 'Bonus treasure!' : 'Treasure found!'
  scene.setAttribute('aria-label', title + ' · ' + coins + ' coins')
  scene.innerHTML = `
  <button aria-label="Continue" autofocus>
    ${sparks(26)}
    <span class="vault" aria-hidden="true">
      <span class="sunbeams"></span>
      <span class="lockbox">${chestArt(color)}</span>
      <span class="casket">${chestArt(color, true)}${chestArt(color, true)}</span>
      <span class="bounty">${gift ? gearArt(gift) : coin}</span>
      <strong>${title}</strong>
      <span class="winnings">${coin}<b>+0</b></span>
    </span>
    <span class="dismiss">Tap to continue</span>
  </button>`
  box.closest('.finish').append(scene)
  scene.showModal()
  const hero = scene.querySelector('.vault')
  const [cx, cy] = center(hero)
  hero.style.setProperty('--x', x - cx + 'px')
  hero.style.setProperty('--y', y - cy + 'px')
  hero.style.setProperty('--ratio', box.offsetWidth / hero.offsetWidth)
  const count = scene.querySelector('.winnings b')
  const start = performance.now()
  fx('unlock')
  let lit = false,
    total = 0
  function close() {
    scene.close()
    scene.remove()
  }
  scene.onclick = close
  scene.oncancel = close

  // Send the exact number of coins on staggered arcs to the counter.
  for (let i = 0; i < coins; i++) {
    const token = document.createElement('span')
    token.innerHTML = coin
    token.className = 'doubloon'
    const side = i % 2 ? 1 : -1
    token.style.setProperty('--arc', side * (225 + ((i * 43) % 140)) + '%')
    token.style.setProperty('--lift', -250 - ((i * 87) % 225) + '%')
    token.style.animationDelay = 660 + (i * 880) / coins + 'ms'
    hero.append(token)
  }
  function frame(now) {
    if (!scene.open || !scene.isConnected) return
    const ms = now - start
    if (ms >= 650 && !lit) {
      lit = true
      burst(...center(hero), 50, true)
    }
    const arrived = Math.min(coins, Math.floor(((ms - 1560) * coins) / 880) + 1)
    if (arrived > total) {
      total = arrived
      count.textContent = '+' + total
      if (total === coins) fx('bonus')
    }
    if (ms >= 4450) close()
    else requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
