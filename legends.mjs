import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { worlds, baseFor } from './journey.js'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const root = process.env.TEST_URL || 'http://localhost:3000'
const key = 'brushquest-v1'
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(6000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await p.clock.install()
  await p.route('**/mouth-*.js', (r) => r.abort())
  const shot = async (name) => {
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: '/tmp/boss-' + name + '.jpg', quality: 92 })
  }
  await p.goto(root)
  const players = () =>
    p.evaluate((key) => JSON.parse(localStorage.getItem(key)).children, key)
  const solve = async () => {
    const ans = (await p.textContent('.puzzle'))
      .match(/\d+/g)
      .reduce((a, b) => a * b)
    await p.fill('dialog input', String(ans))
    await p.click('dialog .cta')
  }
  await p.click('#start')
  await shot('intro')
  await p.click('dialog .secondary')
  await p.clock.runFor(12100)
  await shot('quest')
  await p.click('.pause')
  await p.click('dialog .link')
  const w = worlds[4],
    c = w.islands.length - 1,
    base = baseFor(w.id, c)
  const stages = w.islands
    .flatMap((_, i) => w.pins.map((stop) => baseFor(w.id, i) + stop))
    .slice(0, -1)
  await p.evaluate(
    ({ stages, base, c, key }) => {
      const data = JSON.parse(localStorage.getItem(key))
      Object.assign(data.children[0], {
        name: 'Private',
        lastStop: base + 4,
        mapBase: base,
        routes: { 4: c },
        history: stages.map((stage) => ({ stage, date: Date.now(), stars: 6 })),
      })
      localStorage.setItem(key, JSON.stringify(data))
    },
    { stages, base, c, key },
  )
  await p.reload()
  await p.waitForSelector('.guardian-pin.current')
  await shot('map')
  await p.click('#start')
  await p.waitForSelector('.challenge')
  await shot('launch')
  await p.setViewportSize({ width: 1240, height: 840 })
  await shot('wide')
  await p.click('dialog .secondary')
  assert.equal(await p.locator('.boss-round .spell i').count(), 6)
  await p.clock.runFor(800)
  await shot('widegame')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.clock.runFor(20100)
  assert.equal(await p.locator('.spell .broken').count(), 1)
  await shot('game')
  await p.click('.pause')
  await p.clock.runFor(30000)
  assert.equal(await p.locator('.spell .broken').count(), 1)
  await p.click('dialog .cta')
  for (let i = 2; i <= 5; i++) {
    await p.clock.runFor(20000)
    assert.equal(await p.locator('.spell .broken').count(), i)
  }
  await p.clock.runFor(19700)
  await p.waitForSelector('.promotion')
  await shot('result')
  await p.click('.promotion')
  await p.locator('.chest').first().click()
  await p.clock.runFor(1200)
  await shot('loot')
  await p.setViewportSize({ width: 320, height: 568 })
  await shot('loot-small')
  const links = await p.locator('.finish-links').boundingBox()
  assert(links.y + links.height <= 568, JSON.stringify(links))
  await p.setViewportSize({ width: 390, height: 844 })
  const before = (await players())[0]
  assert.equal(before.costume, 10)
  assert.equal(before.owned.length, 1)
  await p.click('.achievement')
  await p.locator('.hall').scrollIntoViewIfNeeded()
  await shot('hall')
  assert.equal(await p.locator('.hall .saved').count(), 1)
  await p.click('.parents')
  await solve()
  await shot('parent')
  await p.click('.share')
  const url = await p.inputValue('#passport')
  console.log('progress link', url.length, 'characters')
  await shot('share')
  assert(!url.includes('Private'))
  await p.goto(url)
  await p.waitForSelector('dialog h2:text("Add a player?")')
  assert.equal((await players()).length, 1)
  assert.equal(new URL(p.url()).hash, '#brush')
  await p.click('dialog .cta')
  await solve()
  await p.reload()
  const [old, copy] = await players()
  assert.deepEqual(old, before)
  assert.equal(copy.costume, 10)
  assert.equal(copy.history.length, 0)
  assert.equal(copy.carriedStars, 180)
  assert.equal(copy.carriedStops.length, 30)
  assert.deepEqual(copy.owned, before.owned)
  assert.equal(copy.coins, before.coins)
  assert.equal(copy.mapBase, base)
  assert.equal(copy.plainBrush, undefined)
  assert.equal(copy.name, 'Player 2')
  await p.click('nav a[href="#rewards"]')
  await p.click('.surfaces button:has-text("Friends")')
  await p.click('.card:has-text("Ember")')
  await shot('friend')
  await p.click('dialog .close')
  await p.click('nav a[href="#progress"]')
  await p.click('.parents')
  await solve()
  await p.click('.import-save')
  await p.fill('#import-link', url)
  await p.click('dialog .cta')
  await p.click('dialog .cta')
  await p.waitForSelector('.realm')
  assert.equal((await players()).length, 3)
  await p.goto(url.slice(0, -3))
  await p.waitForSelector('dialog h2:text("Cannot open progress")')
  assert.equal((await players()).length, 3)
  assert.deepEqual(errors, [])
  console.log(
    'Guardian rescue, evolution, reward, pause, progress link and import passed',
  )
} finally {
  await browser.close()
}
