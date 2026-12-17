import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  await page.clock.install()
  await page.route('**/mouth-*.js', (route) => route.abort())
  await page.goto(process.env.TEST_URL || 'http://localhost:3000')
  const click = (selector) => page.locator(selector).click()
  for (let [width, height] of [
    [1366, 768],
    [320, 640],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForSelector('#start')
    await page.evaluate(() => document.fonts.ready)
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    await page.screenshot({ path: '/tmp/' + width + '.jpg' })
  }
  await click('#settings')
  await click('#music')
  await click('.close')
  await page.reload()
  await click('#settings')
  assert.equal(await page.isChecked('#music'), false)
  await click('#music')
  await click('.close')
  await click('#help')
  await page.screenshot({ path: '/tmp/intro.jpg' })
  assert.equal(await page.locator('dialog video').count(), 0)
  await click('#watch-demo')
  await page.waitForSelector('dialog video[controls]')
  assert.equal(await page.getAttribute('dialog video', 'src'), './demo.mp4')
  await click('dialog .secondary')
  assert.equal(await page.locator('dialog video').count(), 0)
  await click('dialog .cta')
  assert.equal(await page.locator('#quest-preview').isVisible(), false)
  await click('#start')
  await page.screenshot({ path: '/tmp/launch.jpg' })
  await click('dialog .secondary')
  await click('.pause')
  await page.clock.runFor(3000)
  assert.equal(await page.textContent('#time'), '2:00')
  await click('dialog .cta')
  await page.screenshot({ path: '/tmp/game.jpg' })
  await page.clock.runFor(41000)
  await page.waitForSelector('.incubator.cracking')
  await page.clock.runFor(60000)
  await page.waitForSelector('.incubator.hatched')
  assert.match(await page.textContent('#status'), /Sunny hatched/)
  await page.screenshot({ path: '/tmp/hatched.jpg' })
  await page.clock.runFor(20000)
  assert.match(await page.textContent('.finish'), /Pick a treasure chest/)
  assert(!(await page.locator('.finish .cta').isVisible()))
  assert.deepEqual(
    await page.locator('.chest > img:visible').evaluateAll((imgs) =>
      imgs.map((img) => img.getAttribute('src')),
    ),
    ['./art/chest0.webp', './art/chest1.webp', './art/chest2.webp'],
  )
  await page.screenshot({ path: '/tmp/three-chests.jpg' })
  await click('.chest:nth-child(2)')
  assert.equal(
    await page.getAttribute('.chest.open > img:visible', 'src'),
    './art/open1.webp',
  )
  assert.equal(await page.locator('.chest.missed > img:first-child:visible').count(), 2)
  assert.equal(await page.locator('.chest.open').count(), 1)
  assert.equal(await page.locator('.chest .haul:not(:empty)').count(), 1)
  assert.equal(await page.locator('.chest.chosen').count(), 1)
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    const lastLink = await page.locator('.finish .link').boundingBox()
    assert(
      lastLink.y + lastLink.height <= height,
      JSON.stringify({ width, height, lastLink }),
    )
    await page.screenshot({ path: '/tmp/reveal' + width + '.jpg' })
  }
  assert.match(await page.textContent('.new-pals'), /Sunny/)
  assert.match(await page.textContent('.finish'), /60 of 60/)
  await click('.finish .link')
  await page.screenshot({ path: '/tmp/rewards.jpg' })
  assert.equal(await page.locator('.card:not(.unowned)').count(), 2)
  await click('.surfaces button:nth-child(3)')
  await click('.card:has-text("Sunny")')
  await click('dialog .cta')
  await click('nav a[href="#brush"]')
  await page.reload()
  await page.waitForSelector('.traveller.buddy img[src="./art/baby0.webp"]')
  await click('nav a[href="#progress"]')
  await page.waitForSelector('.row')
  assert.equal(await page.locator('.row').count(), 1)
  await click('nav a[href="#brush"]')
  await page.evaluate(() => {
    window.cameraRequests = 0
    navigator.mediaDevices.getUserMedia = async () => {
      window.cameraRequests++
      throw new DOMException('denied', 'NotAllowedError')
    }
  })
  await page.setViewportSize({ width: 320, height: 568 })
  assert.match(await page.textContent('#start'), /Brush now · Timer/)
  await click('#quest-preview')
  const nextQuest = await page.textContent('dialog #title')
  await click('dialog .close')
  await click('#start')
  assert.equal(await page.locator('dialog').isVisible(), false)
  assert.equal(await page.textContent('#mode'), 'Timer only')
  assert(await page.locator('.objective').isVisible())
  assert.equal(await page.evaluate(() => window.cameraRequests), 0)
  await page.clock.runFor(121000)
  await click('.chest:nth-child(1)')
  await click('.finish .cta')
  await click('#quest-preview')
  assert.notEqual(await page.textContent('dialog #title'), nextQuest)
  await click('dialog .cta')
  await page.waitForSelector('.setup .cta:enabled')
  assert.match(await page.textContent('#status'), /Allow camera/)
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 240
      const ctx = canvas.getContext('2d')
      let i = 0
      setInterval(() => {
        ctx.fillStyle = '#eeccbb'
        ctx.fillRect(0, 0, 320, 240)
        const x = 145 + Math.sin(i++ / 3) * 26
        for (const [dx, dy, r, color] of [
          [0, 0, 25, '#e52729'],
          [-10, -8, 5, '#3dc346'],
          [8, 9, 5, '#eed111'],
          [10, -8, 5, '#149de5'],
        ]) {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(x + dx, 120 + dy, r, 0, 7)
          ctx.fill()
        }
      }, 60)
      window.testCamera = canvas.captureStream(25)
      return window.testCamera
    }
  })
  await click('.setup .cta')
  await page.waitForSelector('.ring:visible')
  await click('.setup .cta')
  await page.waitForSelector('.ring.moving')
  for (const [width, height] of [
    [1366, 768],
    [844, 390],
    [320, 568],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(150)
    const feed = await page.locator('video').boundingBox()
    assert(feed.width >= width - 1 && feed.height >= height - 1)
    assert(Math.abs(feed.width / feed.height - 4 / 3) < 0.002)
    await page.screenshot({ path: '/tmp/live-' + width + '.jpg' })
    for (const el of [
      '.exit',
      '#sound',
      '.framing',
      '.pause',
      '#time',
      '#tip',
      '#status',
    ]) {
      const box = await page.locator(el).boundingBox()
      assert(
        box &&
          box.x >= 0 &&
          box.y >= 0 &&
          box.x + box.width <= width &&
          box.y + box.height <= height,
        el,
      )
    }
  }
  await click('.framing')
  const fitted = await page.locator('video').boundingBox()
  assert(fitted.width <= 391 && fitted.height <= 845)
  await click('.framing')
  await page.screenshot({ path: '/tmp/cam.jpg' })
  await click('.pause')
  await click('#switch')
  assert(await page.evaluate(() => !testCamera.active))
  assert.equal(await page.locator('.live-view,.framing').count(), 0)
  await page.clock.runFor(121000)
  await page.waitForSelector('.finish')
  await click('.chest:nth-child(1)')
  await click('.finish .cta')
  await click('#settings')
  await click('dialog .parents')
  await page.fill(
    'dialog input',
    String(
      (await page.textContent('.puzzle')).match(/\d+/g).reduce((a, b) => a * b),
    ),
  )
  await click('dialog .cta')
  await click('.add')
  await page.fill('dialog input', 'Ocean')
  await click('dialog .cta')
  await click('nav a[href="#progress"]')
  assert.equal(await page.locator('.row').count(), 0)
  await click('#player')
  await page.locator('.player').first().click()
  await page.waitForSelector('.row')
  await click('main .parents')
  await page.fill('dialog input', '0')
  await click('dialog .cta')
  await page.waitForSelector('[role=alert]:visible')
  await page.fill(
    'dialog input',
    String(
      (await page.textContent('.puzzle')).match(/\d+/g).reduce((a, b) => a * b),
    ),
  )
  await click('dialog .cta')
  await page.waitForSelector('.reset')
  const mixed = page.locator('dialog details').first()
  assert.match(await mixed.textContent(), /Switched from camera to timer/)
  assert.equal(await mixed.locator('meter').count(), 0)
  await page.screenshot({ path: '/tmp/parent.jpg' })
  await click('.reset')
  await click('dialog .cta')
  assert.deepEqual(errors, [])
  console.log('Browser checks passed.')
} finally {
  await browser.close()
}
