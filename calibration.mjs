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
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  p.setDefaultTimeout(9500)
  await p.route('**/mouth-*.js', (r) => r.abort())
  // Use fixed face landmarks. Exercise real hand model loading and the real
  // frame scanner on a changing canvas feed with no marker dots.
  await p.route('**/face-*.js', async (r) => {
    const response = await r.fetch()
    const body = await response.text()
    await r.fulfill({
      response,
      body:
        body.replace(/(\w+) as faceDetector/, 'mock as faceDetector') +
        '\nfunction mock(){return {read:()=>window.hiddenFace?null:{width:.33,x:.5,y:.58,eyes:.4,center:.5,eyeSpan:.12,angle:0},close(){}}}',
    })
  })
  await p.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 240
      const c = canvas.getContext('2d'),
        stream = canvas.captureStream(24)
      window.feed = stream
      let tick = 0
      const timer = setInterval(() => {
        if (!stream.active) {
          clearInterval(timer)
          return
        }
        tick++
        c.fillStyle = '#304050'
        c.fillRect(0, 0, 320, 240)
        c.fillStyle = '#c58f71'
        c.beginPath()
        c.ellipse(160, 110, 52, 66, 0, 0, Math.PI * 2)
        c.fill()
        const stage = document.querySelector('.setup')?.dataset.training
        if (!stage && !document.querySelector('.live-view')) return
        if (window.noBrush) return
        c.save()
        if (stage === 'scan') {
          c.translate(160, 29)
          c.rotate(Math.sin(tick / 12) * 0.044)
          c.fillStyle = '#18d4c6'
          c.fillRect(-6, 0, 12, 182)
          c.fillStyle = '#f9faff'
          c.fillRect(6, 0, 9, 29)
        } else {
          c.translate(160, 139)
          const step = document.querySelector('.scan-steps .now')?.textContent
          const direction = step === 'Left' ? 33 : step === 'Front' ? 90 : 149
          c.rotate(
            ((direction + (window.wave ? Math.sin(tick * 0.5) * 12 : 0)) *
              Math.PI) /
              180,
          )
          c.fillStyle = '#18d4c6'
          c.fillRect(0, -3, 90, 6)
        }
        c.restore()
      }, 40)
      return stream
    }
  })
  const open = async () => {
    await p.goto(process.env.TEST_URL || 'http://localhost:3000')
    await p.click('#start')
    await p.click('dialog .cta')
    await p.waitForSelector('#plain')
  }
  const saved = () =>
    p.evaluate(
      () =>
        JSON.parse(localStorage.getItem('brushquest-v1')).children[0]
          .plainBrush,
    )
  const snap = (name) => p.screenshot({ path: '/tmp/teach-' + name + '.jpg' })
  await open()
  await p.click('#plain')
  await snap('intro')
  await p.evaluate(() => (window.noBrush = true))
  await p.click('.setup .cta')
  await p.waitForTimeout(700)
  assert.equal(
    await p.locator('.brush-info progress').getAttribute('value'),
    '0',
  )
  await p.evaluate(() => (window.noBrush = false))
  await p.waitForSelector('.scan-lane.matched')
  await snap('scan')
  await p.waitForSelector('[data-training=pose]')
  await snap('pose')
  await p.waitForSelector('[data-training=review]', { timeout: 18000 })
  assert.equal(await saved(), undefined)
  await snap('review')
  await p.click('.setup .cta')
  const profile = await saved()
  assert.equal(profile.poses.length, 3)
  assert.equal(profile.tolerances.length, 3)
  assert(profile.tolerances.every((d) => d >= 16 && d <= 28))
  assert.deepEqual(Object.keys(profile).sort(), [
    'poses',
    'sections',
    'tolerances',
    'version',
  ])
  assert.equal(profile.sections.length, 3)
  await p.waitForSelector('.count:visible')
  await snap('ready')
  await p.evaluate(() => (window.noBrush = true))
  await p.waitForSelector('.count', { state: 'hidden' })
  await p.waitForTimeout(500)
  assert(await p.isDisabled('.setup .cta'))
  await p.evaluate(() => (window.noBrush = false))
  await p.waitForSelector('.live-view')
  await p.evaluate(() => (window.wave = true))
  await p.waitForSelector('.shaft-line.active')
  await snap('playing')
  await p.evaluate(() => (window.hiddenFace = true))
  await p.waitForSelector('.shaft-line', { state: 'hidden' })
  await p.click('.pause')
  await p.click('#switch')
  assert(await p.evaluate(() => !window.feed.active))
  await p.click('.exit')
  await p.click('dialog .link')
  await open()
  await p.waitForSelector('[data-training=ready]')
  await p.click('#rescan')
  await p.click('#back-scan')
  assert.deepEqual(await saved(), profile)
  await p.click('#forget')
  await p.click('dialog .cta')
  assert.equal(await saved(), undefined)
  // Make a sideways prerecorded clip in Chromium. The file picker never
  // transmits the file or turns the synthetic clip into a live camera.
  const bytes = await p.evaluate(async () => {
    const c = document.createElement('canvas')
    c.width = 320
    c.height = 240
    const ctx = c.getContext('2d')
    const stream = c.captureStream(24)
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    const done = new Promise(
      (resolve) =>
        (recorder.ondataavailable = async (e) =>
          resolve([...new Uint8Array(await e.data.arrayBuffer())])),
    )
    recorder.start()
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = '#304050'
      ctx.fillRect(0, 0, 320, 240)
      ctx.fillStyle = '#18d4c6'
      ctx.fillRect(30, 112 + (i % 3), 260, 16)
      ctx.fillStyle = 'white'
      ctx.fillRect(30, 97, 36, 18)
      await new Promise((r) => setTimeout(r, 48))
    }
    recorder.stop()
    stream.getTracks().forEach((t) => t.stop())
    return done
  })
  await p.setInputFiles('#clip', {
    name: 'test.webm',
    mimeType: 'video/webm',
    buffer: Buffer.from(bytes),
  })
  await p.waitForSelector('#clip-hint:has-text("1 of 2")')
  const box = await p.locator('.clip-view video').boundingBox()
  for (const x of [30, 290])
    await p.mouse.click(box.x + (x / 320) * box.width, box.y + 0.5 * box.height)
  await snap('video')
  await p.click('#fit-clip')
  await p.waitForSelector('[data-training=pose]')
  await p.click('.setup .cta')
  await p.waitForSelector('[data-training=review]')
  await p.waitForSelector('.shaft-line:visible')
  await p.click('.setup .cta')
  assert.equal((await saved()).poses.length, 0)
  await p.click('.pick-brush button:first-child')
  await p.click('.exit')
  assert.deepEqual(errors, [])
  console.log(
    'Guided scan, side practice, preview, persistence, countdown interruption, motion, face loss, cancellation, deletion and sideways video scan passed.',
  )
} finally {
  await browser.close()
}
