import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 1180, height: 810 },
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e))
  p.setDefaultTimeout(9000)
  await p.goto(process.env.TEST_URL || 'http://localhost:3000')
  await p.click('#settings')
  await p.click('#lab')
  await p.waitForSelector('.results strong')
  if (process.env.SEED) {
    await p.fill('.lab input[type=number]', process.env.SEED)
    await p.press('.lab input[type=number]', 'Tab')
  }
  await p.screenshot({ path: '/tmp/sim.jpg' })
  await p.click('#batch')
  await p.waitForSelector('#csv:enabled', { timeout: 80000 })
  await p.screenshot({ path: '/tmp/batch.jpg' })
  const download = p.waitForEvent('download')
  await p.click('#csv')
  const csv = await download
  await csv.saveAs('/tmp/tracking.csv')
  const lines = readFileSync('/tmp/tracking.csv', 'utf8').trim().split('\n')
  assert.equal(lines.length, 61)
  console.log(await p.locator('.results').innerText())
  await p.locator('.scrub input').fill('33')
  await p.waitForSelector('h3:text("Scene 33")')
  await p.screenshot({ path: '/tmp/miss.jpg' })
  await p.check('#facecheck')
  await p.waitForSelector('#batch:enabled', { timeout: 30000 })
  await p.waitForSelector('.results :text("Faces detected")')
  await p.click('#batch')
  await p.waitForSelector('#csv:enabled', { timeout: 90000 })
  const faceDownload = p.waitForEvent('download')
  await p.click('#csv')
  await (await faceDownload).saveAs('/tmp/detected.csv')
  console.log(
    'With detected face landmarks',
    await p.locator('.results').innerText(),
  )
  await p.setViewportSize({ width: 375, height: 812 })
  await p.selectOption('select', 'dots')
  await p.click('#next')
  await p.screenshot({ path: '/tmp/smalllab.jpg' })
  await p.click('.close')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
