import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
})
try {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 1366, height: 768 },
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e))
  p.setDefaultTimeout(5000)
  await p.clock.install()
  await p.route('**/mouth-*.js', (route) => route.abort())
  await p.goto(process.env.TEST_URL || 'http://localhost:3000')

  await p.route('**/face-*.js', (r) =>
    r.fulfill({
      contentType: 'text/javascript',
      body: `
export function faceDetector(){return {read:()=> window.showFace?{width:.31,x:.5,y:.59,eyes:.4,center:.5,eyeSpan:.12,angle:0}:null,close(){}}}`,
    }),
  )

  const player = () =>
    p.evaluate(
      () => JSON.parse(localStorage.getItem('brushquest-v1')).children[0],
    )
  const parents = async () => {
    await p.click('main .parents')
    const answer = (await p.textContent('.puzzle'))
      .match(/\d+/g)
      .reduce((a, b) => a * b)
    await p.fill('dialog input', String(answer))
    await p.click('dialog .cta')
  }
  await p.click('nav a[href="#progress"]')
  await parents()
  await p.click('.rename')
  await p.fill('dialog input', 'Luca')
  await p.click('dialog .cta')
  assert.equal((await player()).name, 'Luca')
  await parents()
  await p.selectOption('#duration', '25')
  await p.setViewportSize({ width: 375, height: 740 })
  await p.click('.fix')
  const end = await p.inputValue('#until')
  const d = new Date(end + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() - 5)
  await p.fill('#from', d.toISOString().slice(0, 10))
  await p.fill('#until', end)
  await p.screenshot({ path: '/tmp/repair.jpg' })
  await p.click('dialog .cta')
  await p.waitForSelector('dialog h3:has-text("6 day streak")')
  await p.click('.close')
  await p.waitForSelector('.stats:has-text("6 day streak")')
  assert.equal((await player()).coins, 0)
  await p.setViewportSize({ width: 1366, height: 768 })
  await p.click('nav a[href="#brush"]')
  for (const [i, stop] of [0, 2, 5].entries()) {
    await p.click('.here .stop' + stop)
    await p.click('dialog .secondary')
    assert.equal(await p.textContent('#time'), '2:30')
    const zones = new Set()
    for (let j = 0; j < 6; j++) {
      zones.add(await p.textContent('#zone'))
      await p.clock.runFor(25000)
    }
    await p.clock.runFor(600)
    assert.equal(zones.size, 6)
    assert.match(await p.textContent('.finish'), /60 of 60/)
    await p
      .locator('.chest')
      .nth(i % 3)
      .click()
    assert.equal(await p.locator('.chest.open').count(), 1)
    assert.equal(await p.locator('.chest.missed:not(.open)').count(), 2)
    assert.equal((await player()).history[i].stage, stop)
    if (i === 0) {
      await p.click('.equip')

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
            ctx.fillStyle = '#354779'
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
          window.testFeed = stream
          return stream
        }
      })
      await p.evaluate(() => {
        window.showFace = true
        window.showBrush = true
      })
      await p.click('#victory')
      await p.waitForSelector('.booth .hat:visible')
      await p.screenshot({ path: '/tmp/booth.jpg' })
      await p.click('.booth .cta')
      await p.clock.runFor(3100)
      await p.waitForSelector('.booth canvas')
      assert(await p.evaluate(() => !window.testFeed.active))
      const [download] = await Promise.all([
        p.waitForEvent('download'),
        p.click('.booth a'),
      ])
      assert.equal(download.suggestedFilename(), 'BrushQuest.png')
      await p.screenshot({ path: '/tmp/snapshot.jpg' })
      await p.click('.booth .secondary')
      await p.waitForSelector('.booth .hat:visible')
      await p.click('.close')
      await p.waitForFunction(() => !window.testFeed.active)
    }
    if (i === 2) {
      await p.screenshot({ path: '/tmp/complete.jpg' })
      assert(await p.isVisible('#other-path'))
      assert((await player()).history[2].coins >= 12)
    }
    if (i === 1) {
      await p.click('[data-sail="2"]')
      await p.reload()
      assert.match(await p.textContent('.region'), /Gusty Gap/)
      await p.click('.region')
      await p.click('[data-chapter="0"]')
    } else await p.click('.finish .cta')
    await p.reload()
    assert.equal(
      await p.locator('.current').getAttribute('data-stop'),
      String([1, 5, 0][i]),
    )
  }
  assert.match(await p.textContent('.region'), /Island 2/)
  await p.screenshot({ path: '/tmp/chapter.jpg' })
  await p.click('.region')
  await p.click('[data-chapter="0"]')
  assert.equal(await p.locator('.here .choice,.here .current').count(), 1)
  assert.equal(await p.locator('.hero-mask').count(), 1)
  await p.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('brushquest-v1'))
    data.children[0].coins = 100
    localStorage.setItem('brushquest-v1', JSON.stringify(data))
  })
  await p.reload()
  await p.click('nav a[href="#shop"]')
  await p.screenshot({ path: '/tmp/shop.jpg' })
  await p.click('.stock .card:has-text("Sky racer")')
  await p.click('dialog .cta')
  assert.equal((await player()).coins, 55)
  await p.reload()
  assert.match(await p.textContent('.stock .card:has-text("Sky racer")'), /Equipped/)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.selectOption('.shop select', '17')
  await p.screenshot({ path: '/tmp/shopphone.jpg' })
  await p.click('nav a[href="#brush"]')
  await p.click('#show3d')
  assert.equal(
    await p.locator('.model').evaluate((el) => el.skin.name),
    'Sky racer',
  )
  await p.click('.close')
  await p.click('nav a[href="#progress"]')
  await p.click('#more')
  assert.equal(await p.locator('.badge:visible').count(), 17)
  await p.screenshot({ path: '/tmp/awards.jpg', fullPage: true })
  // Finish a world on a side trail after the chest has already been opened.
  await p.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('brushquest-v1'))
    const child = data.children[0]
    child.routes[0] = 2
    child.mapBase = 12
    child.history = [0, 1, 2, 5, 6, 7, 8, 11, 12, 13, 17].map((stage) => ({
      stage,
      date: Date.now(),
      seconds: 25,
      stars: 6,
    }))
    localStorage.setItem('brushquest-v1', JSON.stringify(data))
  })
  await p.reload()
  await p.click('nav a[href="#brush"]')
  assert.equal(await p.getAttribute('.current', 'data-stage'), '14')
  await p.click('#quest-preview')
  await p.click('dialog .secondary')
  for (let i = 0; i < 6; i++) await p.clock.runFor(25000)
  await p.clock.runFor(600)
  await p.locator('.chest').first().click()
  assert.match(await p.textContent('.achievement'), /Sky Islands complete/)
  assert.match(await p.textContent('#other-path'), /Stay in Sky Islands/)
  await p.click('.finish .cta')
  await p.reload()
  assert.match(await p.textContent('.atlas-link'), /Candy Clouds/)
  assert.equal(await p.getAttribute('.current', 'data-stage'), '42')
  assert.deepEqual(errors, [])
  console.log(
    'Parent edits, long sessions, alternate path, photos, shop, badges and persistence passed',
  )
} finally {
  await browser.close()
}
