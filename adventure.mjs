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
  for (let i = 0; i < 4; i++) {
    await p.click('.current')
    await p.click('dialog .secondary')
    const zones = new Set()
    for (let j = 0; j < 6; j++) {
      zones.add(await p.textContent('#zone'))
      await p.clock.runFor(20000)
    }
    await p.clock.runFor(500)
    assert.equal(zones.size, 6)
    assert.match(await p.textContent('.finish'), /6 of 6/)
    if (i === 0 || i === 3) await p.click('.equip')
    if (i === 3) await p.screenshot({ path: '/tmp/complete.jpg' })
    await p.click('.finish .cta')
    await p.reload()
    await p.waitForSelector('.current')
    assert.equal(
      await p.locator('.current').getAttribute('data-stop'),
      String((i + 1) % 4),
    )
  }
  assert.equal(await p.textContent('h1'), 'Candy Clouds')
  assert.equal(await p.locator('.hero-mask').count(), 1)
  await p.click('#show3d')
  assert.equal(
    await p.locator('.model').evaluate((el) => el.skin.name),
    'Sky racer',
  )
  assert.deepEqual(errors, [])
  console.log('Four consecutive sessions, unlocks and persistence passed')
} finally {
  await browser.close()
}
