// Cuts the captured frames into the trailer described by edit.json, adds the
// tablet frame, captions and title cards, renders the sound and encodes it.
//
//   OUT=/tmp/trailer node trailer/edit.mjs [trailer.mp4]
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const here = new URL('.', import.meta.url).pathname
const out = process.env.OUT || '/tmp/trailer'
const target = process.argv[2] || path.join(here, 'brushquest-trailer.mp4')
const edit = JSON.parse(fs.readFileSync(path.join(here, 'edit.json'), 'utf8'))
const log = JSON.parse(fs.readFileSync(path.join(out, 'log.json'), 'utf8'))
const { fps } = log
const total = Math.round(edit.duration * fps)

// 1. One numbered frame per output frame.
let at = 0
for (const part of edit.parts) {
  part.at = at / fps
  part.first = at
  at += part.length
}
if (at !== total)
  throw new Error(`Parts cover ${at} frames, expected ${total}`)
const seq = path.join(out, 'sequence')
fs.rmSync(seq, { recursive: true, force: true })
fs.mkdirSync(seq, { recursive: true })
for (const part of edit.parts) {
  const available = log.clips[part.clip].count
  for (let i = 0; i < part.length; i++) {
    const source = part.from + Math.floor(i * (part.speed ?? 1))
    if (source >= available)
      throw new Error(`${part.clip} has ${available} frames, needs ${source}`)
    fs.symlinkSync(
      path.join(out, part.clip, String(source).padStart(5, '0') + '.jpg'),
      path.join(seq, String(part.first + i).padStart(5, '0') + '.jpg'),
    )
  }
}
fs.writeFileSync(path.join(out, 'edit.json'), JSON.stringify(edit))

// 2. Frame, captions and cards, drawn with the game's own fonts and art.
const font = (pkg, file) =>
  'data:font/woff2;base64,' +
  fs
    .readFileSync(path.join(here, '../node_modules/@fontsource', pkg, 'files', file))
    .toString('base64')
const view = { x: 180, y: 34, w: 1560, h: 877.5 }
const css = `
@font-face{font-family:Fredoka;font-weight:700;src:url(${font('fredoka', 'fredoka-latin-700-normal.woff2')})}
@font-face{font-family:Fredoka;font-weight:600;src:url(${font('fredoka', 'fredoka-latin-600-normal.woff2')})}
@font-face{font-family:Nunito;font-weight:800;src:url(${font('nunito', 'nunito-latin-800-normal.woff2')})}
*{box-sizing:border-box}
html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:transparent;color:#fff;font:800 40px Nunito,sans-serif}
b{color:#57ffdc;font-weight:inherit}
.art{position:absolute;inset:-60px;background:url(./world0.webp) center/cover}
.shade{position:absolute;inset:0}
.bezel .art{filter:blur(34px) brightness(.5) saturate(1.2)}
.bezel .shade{background:radial-gradient(120% 90% at 50% 40%,#0530857a,#020d3bd9)}
.bezel{position:absolute;inset:0;
  -webkit-mask:linear-gradient(#000 0 0),url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'><rect x='${view.x}' y='${view.y}' width='${view.w}' height='${view.h}' rx='34'/></svg>`)}");
  -webkit-mask-composite:xor;mask-composite:exclude}
.screen{position:absolute;left:${view.x}px;top:${view.y}px;width:${view.w}px;height:${view.h}px;border-radius:34px;
  box-shadow:0 0 0 5px #a2d6ff,0 0 0 13px #06225c,0 26px 60px 10px #010a2e}
.caption{position:absolute;left:0;right:0;top:${view.y + view.h + 13}px;bottom:0;display:grid;place-items:center;
  font:700 62px Fredoka,sans-serif;letter-spacing:-.5px;text-shadow:0 4px 10px #00143fbd}
.card .art{filter:blur(5px) brightness(.62) saturate(1.15);inset:-20px}
.card .shade{background:radial-gradient(70% 60% at 50% 48%,#04205fa6,#020d3bcc)}
.card{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center}
.card>:not(.art,.shade){position:relative}
.logo{display:flex;align-items:center;font:600 200px Fredoka,sans-serif;letter-spacing:-6px;text-shadow:0 10px 22px #00143f99}
.logo img{width:270px;margin-right:26px;filter:drop-shadow(0 12px 18px #00143f88)}
.tag{font:700 76px Fredoka,sans-serif;margin-top:6px;text-shadow:0 5px 12px #00143fbd}
.small{font-size:42px;margin-top:38px;opacity:.94;text-shadow:0 3px 8px #00143fbd}
.url{margin-top:46px;padding:22px 56px;border-radius:70px;background:linear-gradient(#ffd34f,#ffb028);color:#3a2300;
  font:700 60px Fredoka,sans-serif;box-shadow:0 9px 0 #c66a00,0 20px 34px #00143f88}
.end .logo{font-size:150px;letter-spacing:-4px}.end .logo img{width:200px}
`
const logo =
  '<div class="logo"><img src="./art/ui3.webp">Brush<b>Quest</b></div>'
const pages = {
  bezel:
    '<div class="bezel"><div class="art"></div><div class="shade"></div></div><div class="screen"></div>',
  title: `<div class="card"><div class="art"></div><div class="shade"></div>${logo}<div class="tag">${edit.tagline}</div></div>`,
  end: `<div class="card end"><div class="art"></div><div class="shade"></div>${logo}<div class="tag">${edit.closing}</div><div class="url">${edit.url}</div><div class="small">${edit.footnote}</div></div>`,
}
edit.captions.forEach((c, i) => {
  pages['caption' + i] = `<div class="caption"><span>${c.text}</span></div>`
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/opt/pw-browsers/chromium',
})
const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
await p.goto((process.env.TEST_URL || 'http://localhost:3000') + '/third-party.txt')
for (const [name, html] of Object.entries(pages)) {
  await p.setContent(`<base href="/"><style>${css}</style>${html}`, {
    waitUntil: 'networkidle',
  })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({
    path: path.join(out, name + '.png'),
    omitBackground: true,
  })
}
await browser.close()

// 3. Sound.
const wav = path.join(out, 'sound.wav')
execFileSync(
  'node',
  [path.join(here, 'sound.mjs'), path.join(out, 'log.json'), path.join(out, 'edit.json'), wav],
  { stdio: 'inherit' },
)

// 4. Compose and encode.
const inputs = ['-framerate', String(fps), '-i', path.join(seq, '%05d.jpg')]
const still = (name) =>
  inputs.push('-loop', '1', '-framerate', String(fps), '-t', String(edit.duration), '-i', path.join(out, name + '.png'))
const graph = [
  `color=c=black:s=1920x1080:r=${fps}:d=${edit.duration}[bg]`,
  `[0:v]scale=${view.w}:${Math.round(view.h)}:flags=lanczos[shot]`,
  `[bg][shot]overlay=${view.x}:${view.y}[v0]`,
]
let last = 'v0',
  n = 1
function layer(name, from, until, fade = 0.25) {
  still(name)
  const fades = [
    from > 0 ? `fade=t=in:st=${from}:d=${fade}:alpha=1` : null,
    until < edit.duration ? `fade=t=out:st=${until - fade}:d=${fade}:alpha=1` : null,
  ].filter(Boolean)
  graph.push(`[${n}:v]format=rgba${fades.map((f) => ',' + f).join('')}[l${n}]`)
  graph.push(
    `[${last}][l${n}]overlay=enable='between(t,${from},${until})'[v${n}]`,
  )
  last = 'v' + n++
}
layer('bezel', 0, edit.duration)
edit.captions.forEach((c, i) => layer('caption' + i, c.at, c.until))
layer('title', 0, edit.titleUntil, 0.4)
layer('end', edit.endAt, edit.duration, 0.4)
graph.push(
  `[${last}]fade=t=in:st=0:d=0.3,fade=t=out:st=${edit.duration - 0.5}:d=0.5,format=yuv420p[v]`,
)
execFileSync(
  'ffmpeg',
  [
    '-v', 'error', '-y', ...inputs, '-i', wav,
    '-filter_complex', graph.join(';'),
    '-map', '[v]', '-map', `${n}:a`,
    '-t', String(edit.duration), '-r', String(fps),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', process.env.CRF || '19',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
    target,
  ],
  { stdio: 'inherit' },
)
console.log('wrote', target)
