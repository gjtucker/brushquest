// Render a lightweight image set from the same meshes for devices without WebGL2.
import { brushes } from './journey.js'
import { chromium } from 'playwright'
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.goto(process.env.TEST_URL || 'http://localhost:3000')
  const asset = readdirSync('./dist/assets').find((n) => n.startsWith('mouth-'))
  for (const skin of brushes.slice(Number(process.env.FROM_BRUSH || 0))) {
    const frames = await page.evaluate(
      async ({ asset, skin }) => {
        const { mount } = await import('/assets/' + asset)
        const host = document.createElement('div')
        host.skin = skin
        host.style.cssText = 'width:540px;height:380px'
        document.body.replaceChildren(host)
        return await new Promise((resolve) => {
          let index = 0
          const results = []
          const stop = mount(
            host,
            () => ({
              zone: Math.floor(index / 3),
              surface: index % 3,
              time: 0.93,
              score: 0.25,
            }),
            0,
            (canvas) => {
              if (canvas.width < 500) return
              results.push(canvas.toDataURL('image/webp', 0.88).split(',')[1])
              if (++index === 18) {
                stop()
                resolve(results)
              }
            },
          )
        })
      },
      { asset, skin },
    )
    mkdirSync('public/guide', { recursive: true })
    frames.forEach((src, i) =>
      writeFileSync(
        'public/guide/' + (skin.id * 18 + i) + '.webp',
        Buffer.from(src, 'base64'),
      ),
    )
  }
} finally {
  await browser.close()
}
