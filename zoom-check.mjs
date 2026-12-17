import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
const url = process.env.TEST_URL || 'http://localhost:3000'
try {
  const ctx = await browser.newContext({
    viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true,
  })
  const tab = await ctx.newPage()
  const zoomGesture = (p, type = 'gesturestart') => p.evaluate((type) => {
    const e = new Event(type, { bubbles: true, cancelable: true })
    document.querySelector('main').dispatchEvent(e)
    return e.defaultPrevented
  }, type)
  await tab.goto(url)
  assert(!(await zoomGesture(tab)), 'regular browser leaves page zoom alone')
  assert.doesNotMatch(await tab.locator('meta[name=viewport]').getAttribute('content'), /maximum-scale/)
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await tab.reload()
  assert(await zoomGesture(tab))
  assert(await zoomGesture(tab, 'gesturechange'))
  assert.match(await tab.locator('meta[name=viewport]').getAttribute('content'), /maximum-scale=1/)
  const map = tab.locator('.map-port')
  assert.equal(await map.evaluate(e => getComputedStyle(e).touchAction), 'none')
  const scene = tab.locator('.map-port .terrain')
  const original = await scene.evaluate(e => e.style.transform)
  await tab.locator('#zoomin').tap()
  assert.notEqual(await scene.evaluate(e => e.style.transform), original)
  const beforePinch = await scene.evaluate(e => e.style.transform)
  const cdp = await ctx.newCDPSession(tab)
  const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: pts.map(([x, y], id) => ({x, y, id})),
  })
  await send('touchStart', [[330,520],[490,520]])
  await send('touchMove', [[355,520],[465,520]])
  await send('touchMove', [[385,520],[435,520]])
  await send('touchEnd', [])
  assert.notEqual(await scene.evaluate(e => e.style.transform), beforePinch)
  assert(Math.abs((await tab.evaluate(() => visualViewport.scale)) - 1) < 0.01)
  await tab.locator('#settings').tap()
  await tab.getByLabel('Allow page zoom').check()
  assert(!(await zoomGesture(tab)))
  assert.doesNotMatch(await tab.locator('meta[name=viewport]').getAttribute('content'), /maximum-scale/)
  await tab.reload()
  assert(!(await zoomGesture(tab)), 'accessibility opt-out survives reload')
  console.log('Zoom lock, native gesture guard, map pinch and accessibility override passed.')
} finally {
  await browser.close()
}
