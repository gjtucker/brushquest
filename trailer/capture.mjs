// Plays a real session against the 3D stand-in and saves every video frame.
// Game time is advanced 1/30 s per frame, so the output is perfectly smooth
// however slowly this machine renders.
//
//   npm run build && npx vite preview --port 3000 &
//   npx rolldown trailer/kid.js --format iife --name KidFeed --file /tmp/kid.js
//   OUT=/tmp/trailer KID=/tmp/kid.js node trailer/capture.mjs
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const out = process.env.OUT || '/tmp/trailer'
const fps = 30
const only = process.env.ONLY?.split(',')
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/opt/pw-browsers/chromium',
  args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
})
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1.5,
})
await context.addInitScript(
  fs.readFileSync(process.env.KID || '/tmp/kid.js', 'utf8') +
    ';window.KidFeed = KidFeed;',
)
await context.addInitScript({ path: new URL('./feed.js', import.meta.url).pathname })
const p = await context.newPage()
p.on('pageerror', (e) => console.log('page error', e.message))
const cdp = await context.newCDPSession(p)
await p.clock.install()
await p.goto(process.env.TEST_URL || 'http://localhost:3000')
await p.waitForTimeout(3000)
await p.clock.pauseAt(await p.evaluate(() => Date.now() + 100))
// Game clock at frame 0, to place logged sounds on the frame timeline.
const t0 = await p.evaluate(() => performance.now())

let frame = 0, // frames of game time since stepping began
  shot = null, // the clip being recorded, if any
  kidTime = 0
const clips = {}
const marks = []
const mark = (name) => marks.push({ name, frame, clip: shot?.name, at: shot?.count })
async function step(n = 1) {
  for (let i = 0; i < n; i++) {
    kidTime += 1 / fps
    await p.evaluate((t) => window.__kidFrame(t), kidTime)
    // The clock moves in whole milliseconds, so carry the remainder.
    const due = Math.round(((frame + 1) * 1000) / fps) - Math.round((frame * 1000) / fps)
    await p.clock.runFor(due)
    await p.evaluate((dt) => window.__stepAnimations(dt), 1000 / fps)
    frame++
    if (shot) {
      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 94,
      })
      fs.writeFileSync(
        path.join(shot.dir, String(shot.count++).padStart(5, '0') + '.jpg'),
        Buffer.from(data, 'base64'),
      )
    }
  }
}
const seconds = (s) => step(Math.round(s * fps))
function record(name) {
  if (shot) clips[shot.name] = { start: shot.start, count: shot.count }
  shot = null
  if (!name || (only && !only.includes(name))) return
  const dir = path.join(out, name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  shot = { name, dir, count: 0, start: frame }
  console.log('recording', name, 'at frame', frame)
}
async function tap(selector, wait = 0.35) {
  const box = await p.locator(selector).first().boundingBox()
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  await p.mouse.move(x, y)
  await p.evaluate(([x, y]) => window.__tap(x, y), [x, y])
  await seconds(wait)
  await p.mouse.click(x, y)
  mark('tap ' + selector)
}
const kid = (state) =>
  p.evaluate((s) => Object.assign(window.__kidState, s), state)
const read = (fn) => p.evaluate(fn)

// 1. The world map: look around, flip through worlds, start a quest.
record('map')
await seconds(1.4)
await p.mouse.move(700, 420)
await p.mouse.down()
for (let i = 1; i <= 36; i++) {
  const k = i / 36,
    e = k * k * (3 - 2 * k)
  await p.mouse.move(700 - 230 * e, 420 - 40 * e)
  await step()
}
await p.mouse.up()
await seconds(0.7)
record('worlds')
for (let i = 0; i < 4; i++) {
  await tap('[aria-label="Next world"]', 0.2)
  await seconds(0.95)
}
for (let i = 0; i < 4; i++) {
  await p.click('[aria-label="Previous world"]')
  await seconds(0.2)
}
record('start')
await seconds(0.8)
await tap('#start')
await seconds(1.6)
await tap('dialog .cta')

// 2. Camera setup: face in the oval, show the dotted cap, 3-2-1.
record('setup')
await seconds(1.2)
await kid({ pose: 'show' })
let began = false
for (let i = 0; i < 20 * fps && !began; i++) {
  await step()
  began = await read(() => !!document.querySelector('.game'))
  if (i === 20 * fps - 1) throw new Error('The session never started')
}
mark('begin')

// 3. The session. The child follows the prompted zone a beat late.
const windows = (process.env.WINDOWS || '0-16,17-26,36-47,56-63,77-83,96-107,114-999')
  .split(',')
  .map((w) => w.split('-').map(Number))
let zone = -1,
  change = 0,
  index = 0
await kid({ pose: 'brush', zone: 0, wide: 1 })
const started = frame
while (await read(() => !!document.querySelector('.game'))) {
  const t = (frame - started) / fps
  const inside = windows.findIndex(([a, b]) => t >= a && t < b)
  const name = inside < 0 ? null : 'play' + inside
  if ((shot?.name ?? null) !== name) record(name)
  const prompted = await read(() =>
    Number(document.querySelector('.teeth .active')?.dataset.zone ?? -1),
  )
  if (prompted !== zone) {
    zone = prompted
    change = frame
    mark('zone ' + zone + ' #' + index++)
    await kid({ pose: 'show' })
  }
  if (frame - change === 14) await kid({ pose: 'brush', zone })
  await step()
}
mark('finish')

// 4. Rewards, the gifted AR mask and a victory photo.
record('finish')
await kid({ pose: 'idle', wide: 0 })
await seconds(2.6)
await tap('.chest:nth-child(2)')
await seconds(2)
if (await p.locator('.equip').count()) {
  await tap('.equip')
  await seconds(1.3)
}
await tap('#victory')
record('photo')
await kid({ pose: 'cheer' })
await seconds(3.2)
await tap('.booth .cta')
await seconds(3.6)
await seconds(2.2)
await p.click('dialog .close')
await kid({ pose: 'idle' })

// 5. A look at the wearables and the shop.
record(null)
await p.click('.finish .cta')
await seconds(1)
await p.click('nav a[href="#rewards"]')
await seconds(0.5)
await p.click('.surfaces button:nth-child(2)')
await p.selectOption('.gear-page select', '0')
record('gear')
await seconds(1.2)
for (let i = 0; i < 60; i++) {
  await p.mouse.wheel(0, 5)
  await step()
}
await seconds(0.5)
record(null)

fs.writeFileSync(
  path.join(out, 'log.json'),
  JSON.stringify(
    { fps, frameMs: 1000 / fps, t0, clips, marks, audio: await read(() => window.__audioLog) },
    null,
    1,
  ),
)
console.log(clips)
await browser.close()
