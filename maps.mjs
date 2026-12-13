import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
})
try {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', (e) => errors.push(e))
  p.setDefaultTimeout(4000)
  await p.goto(process.env.TEST_URL || 'http://localhost:3000')
  const capture = async (name, w, h) => {
    await p.setViewportSize({ width: w, height: h })
    await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
    })
    await p.waitForTimeout(150)
    await p.screenshot({ path: '/tmp/map' + name + '.jpg' })
  }
  const seed = async (n) => {
    await p.evaluate((n) => {
      const data = JSON.parse(localStorage.getItem('brushquest-v1'))
      Object.assign(data.children[0], {
        routes: {},
        questVersion: 0,
        mask: 0,
        brush: 2,
        history: Array.from({ length: n }, (_, i) => ({
          date: Date.now(),
          stage: i,
          stars: 6,
        })),
      })
      localStorage.setItem('brushquest-v1', JSON.stringify(data))
    }, n)
    await p.reload()
  }
  assert.equal(await p.locator('.poi').count(), 12)
  assert.equal(await p.locator('.town').count(), 3)
  const camera = () => p.locator('.terrain').evaluate((e) => e.style.transform)
  const initial = await camera()
  await p.mouse.move(600, 330)
  await p.mouse.down()
  await p.mouse.move(340, 290, { steps: 12 })
  await p.mouse.up()
  assert.notEqual(await camera(), initial)
  assert.equal(await p.locator('dialog[open]').count(), 0)
  await p.click('#locate')
  assert.equal(await camera(), initial)
  await p.click('#zoomin')
  assert.notEqual(await camera(), initial)
  await p.click('#overview-map')
  await p.waitForSelector('.chart')
  await p.click('[data-visit="2"]')
  assert.match(await p.textContent('.region'), /Gusty Gap/)
  assert.match(await p.textContent('#start'), /Find route/)
  await p.click('#start')
  await p.click('dialog .cta')
  assert.match(await p.textContent('.region'), /Cloudhaven/)
  await p.click('.here .treasure')
  await p.click('dialog .cta')
  await p.click('.here .stop1')
  await p.click('dialog .cta')
  await p.click('.atlas-link:not(.region)')
  assert.equal(await p.locator('.atlas button').count(), 18)
  await p.click('[data-id="17"]')
  await capture('storm', 390, 844)
  assert.equal(await p.locator('.town').count(), 11)
  assert.equal(await p.locator('.poi').count(), 66)
  assert.match(await p.textContent('.region'), /Spark Port/)
  await p.click('#overview-map')
  assert.match(await p.innerText('[data-visit="0"]'), /Spark Port/)
  await p.click('[aria-label="Next world"]')
  assert.match(await p.innerText('.chart [data-visit="0"]'), /Cloudhaven/)
  await p.click('[data-visit="0"]')
  assert.match(await p.textContent('.region'), /Cloudhaven/)
  await p.click('.atlas-link:not(.region)')
  await p.click('[data-id="4"]')
  await capture('dragon', 1280, 800)
  await p.click('#start')
  await p.click('.close')
  await p.click('.atlas-link')
  await p.click('[data-id="0"]')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.click('.here .camp-trigger')
  for (let i = 0; i < 3; i++) {
    if (i) await p.click('.quest-log')
    await p.click('dialog .cta')
    await p.click('.here .relic')
    if (!i) await p.reload()
  }
  await p.click('dialog .cta')
  await p.reload()
  assert.equal(await p.textContent('#balance'), '15')
  assert.equal(await p.textContent('.quest-count'), 'Complete')
  assert.equal(await p.locator('.relic').count(), 0)
  await seed(1)
  assert.equal(await p.locator('.town').count(), 7)
  assert.equal(await p.locator('.poi').count(), 42)
  await capture('second', 1280, 800)
  await capture('mobile', 390, 844)
  await seed(3)
  await capture('fourth', 390, 844)
  await p.click('.here .stop3')
  await p.click('.close')
  await seed(4)
  await capture('candy', 1440, 900)
  await p.click('a[href="#rewards"]')
  await capture('gear', 1280, 800)
  await p.click('.surfaces button:nth-child(2)')
  await capture('masks', 390, 844)
  await p.click('.card.worn')
  await p.click('dialog .cta')
  assert.equal(await p.locator('.card.worn').count(), 0)
  await p.selectOption('.gear-page select', '5')
  assert.equal(await p.locator('.gear-page .card').count(), 10)
  await p.locator('.card', { hasText: 'Starfish kisses' }).click()
  await p.click('dialog button.cta')
  assert.match(await p.textContent('.card.worn'), /Starfish kisses/)
  await p.selectOption('.gear-page select', 'mine')
  assert.match(await p.textContent('.card.worn'), /Starfish kisses/)
  assert.deepEqual(errors, [])
  console.log('World previews, navigation and equipment passed.')
} finally {
  await browser.close()
}
