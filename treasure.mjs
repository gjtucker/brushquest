import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
})
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(5500)
  await p.clock.install()
  await p.route(/\/mouth[.-]/, (r) => r.abort())
  await p.goto(process.env.TEST_URL || 'http://localhost:3000')
  const shot = (name) => p.screenshot({ path: '/tmp/vault-' + name + '.png' })
  const player = () =>
    p.evaluate(
      () => JSON.parse(localStorage.getItem('brushquest-v1')).children[0],
    )
  for (const stage of [0, 5]) {
    if (stage === 5) {
      await p.evaluate(() => {
        const state = JSON.parse(localStorage.getItem('brushquest-v1'))
        const child = state.children[0]
        child.history.push({ ...child.history[0], stage: 2 })
        child.lastStop = 2
        localStorage.setItem('brushquest-v1', JSON.stringify(state))
      })
      await p.reload()
    }
    await p.click('.here .stop' + stage)
    if (stage === 5) {
      assert.match(await p.textContent('.launch'), /10 bonus coins/)
      await p.waitForTimeout(750)
      await shot('intro')
    }
    await p.click('dialog .secondary')
    if (stage === 5) {
      await p.clock.runFor(61100)
      assert.equal(await p.locator('.strongbox .lit').count(), 3)
      await shot('half')
      await p.clock.runFor(55000)
      await p.waitForSelector('.strongbox .lit:nth-child(6)')
      assert.equal(await p.locator('.strongbox .lit').count(), 6)
      await p.clock.runFor(1400)
    } else await p.clock.runFor(120500)
    await p.waitForSelector('.finish')
    await p.waitForTimeout(1350)
    const saved = await player(),
      reward = saved.history.at(-1)
    assert.equal(reward.stage, stage)
    if (stage === 5) assert(reward.coins >= 15)
    await shot(stage + '-before')
    const i = stage === 0 ? 2 : 0
    await p.locator('.chest').nth(i).click()
    await p.waitForSelector('.jackpot[open]')
    assert.equal(await p.locator('.doubloon').count(), reward.coins)
    assert.equal(
      await p.locator('.bounty .mask-art').count(),
      reward.gift != null ? 1 : 0,
    )
    assert.equal(await p.locator('.chest.open').count(), 1)
    await p.waitForTimeout(1320)
    await shot(stage + '-coins')
    await p.waitForFunction(
      (n) => document.querySelector('.winnings b')?.textContent === '+' + n,
      reward.coins,
    )
    await shot(stage + '-gift')
    if (stage === 0) await p.click('.jackpot button')
    await p.waitForSelector('.jackpot', { state: 'detached' })
    await shot(stage + '-settled')
    assert.deepEqual(await player(), saved)
  }
  assert.deepEqual(errors, [])
  console.log(
    'Treasure gems, chosen chest animation, coin count, gift, skip, timeout and saved prize passed',
  )
} finally {
  await b.close()
}
