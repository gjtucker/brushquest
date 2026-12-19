import { chromium } from 'playwright'
import { worlds } from './journey.js'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
})
try {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 },
  })
  p.setDefaultTimeout(5000)
  const error = []
  p.on('pageerror', (e) => error.push(e))
  p.on('response', (r) => {
    if (!r.ok() && r.status() >= 400) console.log(r.status(), r.url())
  })
  const snap = async (name) => {
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(160)
    await p.screenshot({
      path: '/tmp/wear' + name + '.jpg',
      quality: 91,
      fullPage: name.startsWith('shop'),
    })
  }
  await p.route('**/face-*.js', (r) =>
    r.fulfill({
      contentType: 'text/javascript',
      body: 'export function faceDetector(){return {read:()=>({width:.36,x:.5,y:.59,eyes:.4,center:.5,eyeSpan:.14,angle:0}),close(){}}}',
    }),
  )
  await p.clock.install()
  await p.route('**/mouth-*.js', (r) => r.abort())
  await p.goto(process.env.TEST_URL || 'http://localhost:3000')
  for (const w of worlds) {
    await p.click('#overview-map')
    assert.match(await p.textContent('.region'), new RegExp(w.islands[0]))
    const labels = await p.locator('.island-title').allInnerTexts()
    assert.deepEqual(
      labels.map((t) => t.trim()),
      w.islands,
    )
    if ([0, 4, 5, 7].includes(w.id)) await snap('overview' + w.id)
    await p.click('[data-visit="0"]')
    assert.match(await p.textContent('.region'), new RegExp(w.islands[0]))
    await p.click('[aria-label="Next world"]')
  }
  console.log('18 maps OK')
  await p.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('brushquest-v1'))
    data.children[0].coins = 80
    localStorage.setItem('brushquest-v1', JSON.stringify(data))
  })
  await p.reload()
  await p.click('nav a[href="#shop"]')
  for (const w of worlds) {
    await p.selectOption('.shop select', String(w.id))
    await p.evaluate(() =>
      Promise.all([...document.images].map((i) => i.decode())),
    )
    assert.equal(await p.locator('.stock-grid:not(.fantasy-stock) .card').count(), 11)
    if ([5, 12].includes(w.id)) await snap('shop' + w.id)
  }
  console.log('All shop items OK')
  await p.selectOption('.shop select', '5')
  await p.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const c = document.createElement('canvas')
      c.width = 640
      c.height = 480
      const ctx = c.getContext('2d')
      const draw = () => {
        ctx.fillStyle = '#12244d'
        ctx.fillRect(0, 0, 640, 480)
        const spot = (x, y, w, h, color) => {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        spot(320, 208, 116, 138, '#ffa477')
        spot(275, 192, 10, 13, 'black')
        spot(365, 192, 10, 13, 'black')
        spot(320, 274, 31, 12, '#800c38')
      }
      draw()
      window.feed = c.captureStream(15)
      const timer = setInterval(
        () => (window.feed.active ? draw() : clearInterval(timer)),
        60,
      )
      return window.feed
    }
  })
  await p.reload()
  await p.selectOption('.shop select', '5')
  for (const name of [
    'Shark fin',
    'Whale song',
    'Reef bubbles',
    'Starfish kisses',
    'Scuba diver',
  ]) {
    await p.locator('.stock .card', { hasText: name }).click()
    await p.click('.try-camera')
    await p.waitForSelector('.fitting .hat:visible')
    await snap(name.split(' ')[0])
    if (name === 'Scuba diver') await p.click('dialog .cta')
    else await p.click('.close')
    await p.waitForFunction(() => !window.feed.active)
  }
  await p.reload()
  await p.click('a[href="#rewards"]')
  await p.click('.surfaces button:nth-child(2)')
  assert.match(await p.textContent('.card.worn'), /Scuba diver/)
  await snap('mine')
  assert.match(await p.textContent('.wallet'), /48 coins/)
  await p.click('nav a[href="#brush"]')
  await p.click('#start')
  await p.click('dialog .secondary')
  for (let i = 0; i < 6; i++) await p.clock.runFor(20000)
  await p.clock.runFor(600)
  await p.locator('.chest').first().click()
  await p.click('#victory')
  await p.waitForSelector('.booth .hat:visible')
  assert.equal(await p.textContent('.booth option:checked'), 'Scuba diver')
  await p
    .locator('.booth .hat:visible')
    .last()
    .evaluate((img) => img.decode())
  await p.click('.booth .cta')
  await p.clock.runFor(3100)
  await p.waitForSelector('.booth canvas')
  assert(await p.evaluate(() => !window.feed.active))
  // The snorkel rises to the right of the forehead, above the brush sticker.
  // Check for its orange tip in the flattened image, not just the live overlay.
  assert(
    await p.evaluate(() => {
      const canvas = document.querySelector('.booth canvas')
      const pixels = canvas.getContext('2d').getImageData(412, 63, 22, 22).data
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i] > 220 && pixels[i + 1] < 140 && pixels[i + 2] < 110)
          return true
      return false
    }),
  )
  await snap('victory')
  console.log('Fitting room and purchase passed', error)
  assert.deepEqual(error, [])
} finally {
  await browser.close()
}
