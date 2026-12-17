import { chromium, devices } from 'playwright'
import assert from 'node:assert/strict'
import { pack } from './passport.js'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
})
try {
  const context = await browser.newContext(devices['iPhone 13'])
  const page = await context.newPage()
  const errors = []
  const downloads = []
  page.on('pageerror', error => errors.push(error))
  page.on('request', request => downloads.push(request.url()))
  const starter = pack({coins: 30, history: [], owned: [], mapBase: 0})
  await page.goto((process.env.TEST_URL || 'http://localhost:3000') + '#save=' + starter)
  await page.getByRole('button', {name:'Continue as a parent'}).click()
  const answer = (await page.locator('.puzzle').textContent()).match(/\d+/g).reduce((a,b)=>a*b)
  await page.locator('dialog input').fill(String(answer))
  await page.locator('dialog .cta').click()
  await page.locator('nav a[href="#shop"]').click()
  const shopItem = name => page.locator('.fantasy-stock .card').filter({hasText:name})
  for (const name of ['Dragonfire Brush','Crystal Teeth']) {
    await shopItem(name).click()
    await page.getByRole('button',{name:'Buy & equip'}).click()
    assert.match(await shopItem(name).textContent(), /Equipped/)
  }
  assert.match(await page.locator('.shop .wallet').textContent(), /5 coins/)
  await shopItem('Crystal Teeth').click()
  assert.equal(await page.locator('#grin-toggle').isChecked(), false)
  await page.locator('#grin-toggle').check()
  await page.locator('dialog .close').click()
  await page.reload()
  await shopItem('Crystal Teeth').click()
  assert(await page.locator('#grin-toggle').isChecked())
  await page.locator('dialog .close').click()
  await page.locator('nav a[href="#brush"]').click()
  await page.locator('#start').click()
  await page.getByRole('button',{name:'Timer only'}).click()
  await page.locator('canvas[data-brush="dragonfire"][data-teeth="crystal"]').waitFor()
  await page.waitForFunction(() => !document.querySelector('#points').textContent.startsWith('0 /'), {}, {timeout:10000})
  assert.equal(await page.locator('#mode').textContent(), 'Timer only')
  assert(!downloads.some(url => /\.wasm|\/pose\.task/.test(url)))
  await page.locator('.exit').click()
  await page.getByRole('button',{name:'End without saving'}).click()
  await page.locator('#start').click()
  await page.getByRole('button',{name:'Use camera'}).click()
  await page.locator('.crystal-grin[src="./crystal-teeth.svg"]').waitFor({state:'attached'})
  assert.deepEqual(errors, [])
  console.log('Fantasy gear purchase, reload, live 3D timer, and camera opt-in passed.')
} finally {
  await browser.close()
}
