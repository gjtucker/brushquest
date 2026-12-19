import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
})
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(7500)
  const errors = []
  p.on('pageerror', (e) => errors.push(e))
  await p.route('**/mouth-*.js', (r) => r.abort())
  await p.route('**/face-*.js', (r) =>
    r.fulfill({
      contentType: 'text/javascript',
      body: `
export function faceDetector(){return {read:()=> window.showFace?{width:.31,x:.5,y:.59,eyes:.4,center:.5,eyeSpan:.12,angle:0}:null,close(){}}}`,
    }),
  )
  await p.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    window.played = []
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.played.push(this.buffer.duration)
      return start.apply(this, args)
    }
  })
  await p.goto(process.env.TEST_URL || 'http://localhost:3000')
  await p.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 240
      const ctx = canvas.getContext('2d')
      const stream = canvas.captureStream(24)
      const video = setInterval(() => {
        if (!stream.active) {
          clearInterval(video)
          return
        }
        ctx.fillStyle = window.showFace ? '#354779' : '#171824'
        ctx.fillRect(0, 0, 320, 240)
        const circle = (x, y, r, color, h = r) => {
          ctx.beginPath()
          ctx.ellipse(x, y, r, h, 0, 0, 2 * Math.PI)
          ctx.fillStyle = color
          ctx.fill()
        }
        if (window.showFace) {
          circle(160, 111, 50, '#c58258', 65)
          circle(140, 98, 6, '#202138')
          circle(180, 98, 6, '#202138')
          circle(160, 142, 16, '#752635', 6)
        }
        if (window.showBrush) {
          circle(223, 157, 21, '#dc302a')
          circle(230, 154, 4, '#26be57')
          circle(216, 165, 4, '#16b9e3')
          circle(214, 150, 4, '#ffdf19')
        }
      }, 35)
      return stream
    }
  })
  await p.click('#settings')
  await p.click('#sample')
  await p.waitForFunction(() => window.played.length === 1)
  await p.click('.close')
  const setup = async () => {
    await p.click('#start')
    await p.click('dialog .cta')
    await p.waitForSelector('#auto')
  }
  await setup()
  await p.waitForSelector('#status:has-text("Turn on a light")')
  assert(await p.isHidden('.count'))
  await p.evaluate(() => (window.showFace = true))
  await p.waitForSelector('.aim.aligned')
  await p.waitForTimeout(700)
  assert(await p.isHidden('.count'))
  await p.screenshot({ path: '/tmp/align.jpg' })
  await p.evaluate(() => (window.showBrush = true))
  await p.waitForSelector('.count:visible')
  await p.evaluate(() => (window.showFace = false))
  await p.waitForSelector('.count', { state: 'hidden' })
  await p.click('#auto')
  await p.evaluate(() => (window.showFace = true))
  await p.setViewportSize({ width: 1280, height: 800 })
  await p.waitForTimeout(850)
  assert(await p.isHidden('.count'))
  await p.click('#auto')
  await p.waitForSelector('.count:visible')
  await p.screenshot({ path: '/tmp/count.jpg' })
  await p.click('#dress')
  await p.waitForTimeout(550)
  assert(await p.isHidden('.count'))
  await p.click('.close')
  for (const i of [3, 2, 1]) {
    await p.waitForFunction(
      (i) => document.querySelector('.count')?.textContent === String(i),
      i,
    )
  }
  await p.waitForSelector('.live-view')
  assert(await p.isHidden('.aim'))
  assert.equal(await p.textContent('#mode'), 'Camera')
  await p.click('.pause')
  await p.click('dialog .link')
  await p.evaluate(() => (window.showBrush = false))
  await setup()
  await p.click('.pick-brush button:last-child')
  await p.waitForSelector('.live-view')
  assert.match(await p.textContent('#status'), /Timed/)
  await p.click('.pause')
  await p.click('#switch')
  assert.equal(await p.locator('video').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    'Bundled audio, face framing, automatic countdown, cancellation, manual override and timed mirror passed',
  )
} finally {
  await browser.close()
}
