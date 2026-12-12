// A small musical score, synthesized locally. Six bars of 4/4 per brushing zone.
// Use audio time for note scheduling. The game clock resyncs the beat after a pause.
const chords = [
  [0, 4, 7, 11],
  [7, 11, 14, 19],
  [9, 12, 16, 19],
  [5, 9, 12, 16],
  [2, 5, 9, 12],
  [7, 12, 14, 17],
  [0, 4, 7, 14],
  [4, 7, 11, 14],
  [5, 9, 12, 16],
  [0, 4, 7, 12],
  [2, 5, 9, 12],
  [7, 11, 14, 19],
]
const riffs = [
  [2, , 3, 2, , 1, 2],
  [1, 2, , 3, 2, , 0, 1],
  [3, , 2, , 1, 0, , 1],
  [2, 1, 0, 1, 2, , 3],
  [0, , 1, 2, 3, 2, , 0],
  [3, 1, , 2, 1, , 0],
  [1, , 2, 1, 3, , 1, 0],
  [2, 3, 2, , 1, , 0, 1],
  [1, 2, , 1, 3, , 2],
]
const frequency = (n) => 261.626 * 2 ** (n / 12)
export function soundtrack(prefs) {
  let ctx,
    output,
    music,
    next = 0
  function init() {
    if (!prefs.sound || !window.AudioContext) return false
    if (!ctx) {
      ctx = new AudioContext()
      output = ctx.createGain()
      output.gain.value = 0.55
      output.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return true
  }
  function voice(bus, at, hz, volume, span, type = 'sine', attack = 0.012) {
    const osc = ctx.createOscillator(),
      amp = ctx.createGain()
    osc.type = type
    osc.frequency.value = hz
    amp.gain.setValueAtTime(0.0001, at)
    amp.gain.exponentialRampToValueAtTime(volume, at + attack)
    amp.gain.exponentialRampToValueAtTime(0.0001, at + span)
    osc.connect(amp).connect(bus)
    osc.start(at)
    osc.stop(at + span + 0.02)
  }
  function chime(...notes) {
    if (!init()) return
    const start = ctx.currentTime + 0.01
    notes.forEach((hz, i) => {
      const t = start + i * 0.095
      voice(output, t, hz, 0.14, 0.55)
      voice(output, t, hz * 2.008, 0.033, 0.28)
      voice(output, t, hz * 3, 0.008, 0.13)
    })
  }
  // Locally rendered clips share the unlocked audio context with the music.
  // Ignore late responses after pause, mute, navigation or a new prompt.
  const clips = new Map()
  let request = 0,
    narrator
  function hush() {
    request++
    if (narrator) {
      const { source, volume } = narrator
      volume.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.024)
      source.stop(ctx.currentTime + 0.12)
    }
    narrator = null
  }
  async function speak(key) {
    hush()
    if (!prefs.voice || !init()) return
    const tag = request
    try {
      if (!clips.has(key))
        clips.set(
          key,
          fetch('./voice/' + key + '.mp3')
            .then((res) => res.arrayBuffer())
            .then((bytes) => ctx.decodeAudioData(bytes)),
        )
      const buffer = await clips.get(key)
      if (tag !== request) return
      const source = ctx.createBufferSource()
      const volume = ctx.createGain()
      narrator = { source, volume }
      source.buffer = buffer
      source.connect(volume).connect(output)
      source.onended = () => {
        if (narrator?.source === source) narrator = null
      }
      source.start()
    } catch {
      clips.delete(key) // Text and visual guidance stay available offline.
    }
  }
  function stop() {
    hush()
    if (music) {
      const old = music
      old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.032)
      setTimeout(() => old.disconnect(), 220)
      music = null
    }
    if (ctx && !prefs.sound)
      output.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.012)
  }
  function toggle() {
    stop()
    if (init()) output.gain.setTargetAtTime(0.55, ctx.currentTime, 0.012)
  }
  function score(ms, world) {
    if (
      !prefs.sound ||
      prefs.music === false ||
      !ctx ||
      ctx.state !== 'running'
    )
      return
    const beat = 20000 / 48
    if (!music) {
      music = ctx.createGain()
      music.connect(output)
      next = Math.ceil(ms / beat)
    }
    const key = [0, 5, -2, 2, -5, 3, -3, 7, -1][world % 9]
    const quiet = !!narrator
    music.gain.setTargetAtTime(quiet ? 0.33 : 0.84, ctx.currentTime, 0.075)
    if (next * beat < ms - 100) next = Math.ceil(ms / beat)
    while (next * beat < ms + 220) {
      const t = ctx.currentTime + Math.max(0.01, (next * beat - ms) / 1000)
      const step = next % 8,
        bar = Math.floor(next / 8),
        chord = chords[bar % chords.length]
      const note = riffNote(bar, world, step)
      if (step === 0 || step === 4)
        voice(
          music,
          t,
          frequency(key + chord[step === 0 ? 0 : 2] - 12),
          0.089,
          1.65,
          'sine',
          0.05,
        )
      if (step === 2 || step === 6) {
        for (const degree of chord.slice(1, 3))
          voice(
            music,
            t,
            frequency(key + degree),
            0.028,
            0.98,
            'triangle',
            0.045,
          )
      }
      if (note != null && bar % 6 !== 5) {
        const hz = frequency(key + 12 + chord[note])
        voice(music, t, hz, 0.055, 0.73)
        voice(music, t, hz * 2, 0.008, 0.31)
      }
      next++
    }
  }
  function riffNote(bar, world, step) {
    return riffs[(world + Math.floor(bar / 3)) % riffs.length][step]
  }
  return { stop, toggle, score, chime, speak, hush }
}
