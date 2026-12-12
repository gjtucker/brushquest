import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 850 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e))
  await p.goto(process.env.TEST_URL || 'http://localhost:3000')
  await p.click('#show3d')
  await p.waitForSelector('dialog canvas', { timeout: 7000 })
  for (const i of [1, 2, 3]) {
    await p.click('.surfaces button:nth-child(' + i + ')')
    await p.waitForTimeout(300)
    await p.locator('dialog').screenshot({ path: '/tmp/d' + i + '.png' })
  }
  await p.click('.inspect')
  await p.waitForTimeout(420)
  await p.locator('dialog').screenshot({ path: '/tmp/inspect.jpg' })
  await p.fill('.spin-control input', '90')
  await p.waitForTimeout(420)
  await p.locator('dialog').screenshot({ path: '/tmp/underside.jpg' })
  await p.click('.inspect')
  await p.click('.close')
  await p.click('#start')
  await p.click('dialog .secondary')
  await p.waitForSelector('.game canvas')
  await p.waitForTimeout(450)
  await p.screenshot({ path: '/tmp/game3d.jpg' })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(500)
  await p.screenshot({ path: '/tmp/gameMobile.jpg' })
  assert.deepEqual(errors, [])
  await p.click('.exit')
  await p.click('dialog .link')
  await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('brushquest-v1'))
    d.children[0].history = [
      {
        date: Date.now(),
        camera: true,
        stars: 4,
        motion: [11000, 0, 15200, 6000, 14000, 14900],
      },
    ]
    localStorage.setItem('brushquest-v1', JSON.stringify(d))
  })
  await p.reload()
  await p.click('#settings')
  await p.click('.parents')
  await p.fill(
    'dialog input',
    String(
      (await p.textContent('.puzzle')).match(/\d+/g).reduce((a, b) => a * b),
    ),
  )
  await p.click('dialog .cta')
  await p.click('summary')
  await p.waitForSelector('.report-model canvas', { timeout: 7000 })
  await p.locator('.report-model').screenshot({ path: '/tmp/report.png' })
  assert.deepEqual(errors, [])
  console.log('3D guide and session checks passed')
} finally {
  await b.close()
}
