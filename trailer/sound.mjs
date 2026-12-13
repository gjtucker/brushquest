// Renders the trailer's soundtrack offline: the game's own music from
// sound.js as a continuous bed, plus the chimes and coach prompts that the
// capture logged, moved to wherever their frames ended up in the edit.
//
//   node trailer/sound.mjs <log.json> <edit.json> <out.wav>
import { chromium } from 'playwright'
import fs from 'node:fs'

const [logFile, editFile, outFile] = process.argv.slice(2)
const log = JSON.parse(fs.readFileSync(logFile, 'utf8'))
const edit = JSON.parse(fs.readFileSync(editFile, 'utf8'))
// Game milliseconds per captured frame (the first capture ran at 34).
const frame = log.frameMs ?? 34
// Map each logged sound to the edit's timeline, if its frame made the cut.
const sounds = []
for (const part of edit.parts) {
  if (!part.clip) continue
  const clip = log.clips[part.clip]
  const from = log.t0 + (clip.start + part.from) * frame,
    to = from + part.length * frame * (part.speed ?? 1)
  for (const s of log.audio) {
    if (s.music || s.t < from || s.t >= to) continue
    sounds.push({
      ...s,
      at: part.at + (s.t - from) / frame / log.fps / (part.speed ?? 1),
    })
  }
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/opt/pw-browsers/chromium',
})
const p = await browser.newPage()
await p.goto(process.env.TEST_URL || 'http://localhost:3000')
const source = fs
  .readFileSync(new URL('../sound.js', import.meta.url), 'utf8')
  .replace('export function soundtrack', 'window.soundtrack = function')
const wav = await p.evaluate(
  async ({ source, sounds, edit }) => {
    const rate = 48000,
      length = edit.duration
    const off = new OfflineAudioContext(2, rate * length, rate)
    const master = off.createGain()
    master.connect(off.destination)
    master.gain.setValueAtTime(1, Math.max(0, length - 1.6))
    master.gain.linearRampToValueAtTime(0, length)
    const bed = off.createGain()
    bed.connect(master)
    // sound.js schedules against the context clock, so hand it a clock
    // that this script moves forward itself.
    let clock = 0
    window.AudioContext = function () {
      return {
        get currentTime() {
          return clock
        },
        state: 'running',
        destination: bed,
        createGain: () => off.createGain(),
        createOscillator: () => off.createOscillator(),
      }
    }
    new Function(source)()
    const music = window.soundtrack({ sound: true, voice: false, music: true })
    music.chime()
    for (let ms = 0; ms < (length + 2) * 1000; ms += 100) {
      clock = ms / 1000 + edit.musicAt
      if (clock >= 0 && clock < length) music.score(ms, edit.world ?? 0)
    }
    const clips = {}
    const names = 'done edge0 edge1 edge2 in0 in1 in2 ready win zone0 zone1 zone2 zone3 zone4 zone5'
    for (const name of names.split(' ')) {
      const bytes = await (await fetch('./voice/' + name + '.mp3')).arrayBuffer()
      clips[name] = await off.decodeAudioData(bytes)
    }
    const effects = off.createGain()
    effects.gain.value = 0.55
    effects.connect(master)
    const spoken = sounds.filter((s) => s.speech).sort((a, b) => a.at - b.at)
    bed.gain.setValueAtTime(edit.musicGain ?? 2.4, 0)
    spoken.forEach((s, i) => {
      const buffer = Object.values(clips).reduce((a, b) =>
        Math.abs(a.duration - s.speech) < Math.abs(b.duration - s.speech) ? a : b,
      )
      const node = off.createBufferSource(),
        gain = off.createGain()
      node.buffer = buffer
      gain.gain.value = 1.75
      node.connect(gain).connect(effects)
      node.start(s.at)
      // A new prompt interrupts the previous one, as in the game.
      const until = Math.min(s.at + buffer.duration, spoken[i + 1]?.at ?? Infinity)
      if (until < s.at + buffer.duration)
        gain.gain.setTargetAtTime(0.0001, until, 0.03)
      bed.gain.setTargetAtTime((edit.musicGain ?? 2.4) * 0.45, s.at, 0.08)
      bed.gain.setTargetAtTime(edit.musicGain ?? 2.4, until, 0.25)
    })
    for (const s of sounds) {
      if (s.speech) continue
      const osc = off.createOscillator(),
        amp = off.createGain()
      osc.type = s.type
      osc.frequency.value = s.hz
      amp.gain.setValueAtTime(0.0001, s.at)
      amp.gain.exponentialRampToValueAtTime(s.volume, s.at + s.attack)
      amp.gain.exponentialRampToValueAtTime(0.0001, s.at + s.span)
      osc.connect(amp).connect(effects)
      osc.start(s.at)
      osc.stop(s.at + s.span + 0.02)
    }
    const audio = await off.startRendering()
    const n = audio.length,
      bytes = new DataView(new ArrayBuffer(44 + n * 4))
    const text = (at, s) =>
      [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)))
    text(0, 'RIFF')
    bytes.setUint32(4, 36 + n * 4, true)
    text(8, 'WAVEfmt ')
    bytes.setUint32(16, 16, true)
    bytes.setUint16(20, 1, true)
    bytes.setUint16(22, 2, true)
    bytes.setUint32(24, rate, true)
    bytes.setUint32(28, rate * 4, true)
    bytes.setUint16(32, 4, true)
    bytes.setUint16(34, 16, true)
    text(36, 'data')
    bytes.setUint32(40, n * 4, true)
    const left = audio.getChannelData(0),
      right = audio.getChannelData(1)
    for (let i = 0; i < n; i++) {
      // Soft limiter so layered chimes and speech never clip.
      const clip = (x) => Math.tanh(x * 1.5) * 32767
      bytes.setInt16(44 + i * 4, clip(left[i]), true)
      bytes.setInt16(46 + i * 4, clip(right[i]), true)
    }
    let binary = ''
    const raw = new Uint8Array(bytes.buffer)
    for (let i = 0; i < raw.length; i += 32768)
      binary += String.fromCharCode(...raw.subarray(i, i + 32768))
    return btoa(binary)
  },
  { source, sounds, edit },
)
fs.writeFileSync(outFile, Buffer.from(wav, 'base64'))
console.log(sounds.length, 'sounds placed →', outFile)
await browser.close()
