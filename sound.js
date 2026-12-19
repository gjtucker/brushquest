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
  const roots = [0, 5, -2, 2, -5, 3, -3, 7, -1, 4, -4, 2, -2, 0, 5, 3, -5, 7]
  // Musical effects share the mute and gesture-unlocked context, but
  // remain independent of the continuous music and narration switches.
  function glide(bus, t, hz, end, volume, duration) {
    const tone = ctx.createOscillator(),
      gain = ctx.createGain()
    tone.frequency.setValueAtTime(hz, t)
    tone.frequency.exponentialRampToValueAtTime(end, t + duration)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.013)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    tone.connect(gain).connect(bus)
    tone.start(t)
    tone.stop(t + duration + 0.01)
  }
  function fx(event, world, index = 0) {
    if (!init()) return
    const t = ctx.currentTime + 0.01,
      key = roots[world]
    if (event === 'unlock') {
      // Two clicks of the lock, a rising sweep and a chord as the lid opens.
      for (const dt of [0, 0.24]) glide(output, t + dt, 490, 105, 0.1, 0.09)
      glide(output, t + 0.31, 160, 1080, 0.08, 0.36)
      for (const n of [0, 4, 7, 12])
        voice(output, t + 0.65, frequency(key + n), 0.06, 1.1, 'triangle')
      for (const [i, n] of [12, 16, 19, 24, 28, 31, 36].entries())
        voice(output, t + 0.68 + i * 0.106, frequency(key + n), 0.075, 0.59)
      return
    }
    const notes = {
      break: [0, 7, 12],
      bonus: [7, 14, 19],
      victory: [0, 7, 12, 16, 19, 24, 28],
      open: [0, 4, 7, 12],
      summon: [-12, -5, 0, 3, 7, 12],
      reward: [0, 4, 7, 14, 19],
      travel: [7, 12, 16],
    }[event]
    const low = event === 'summon'
    if (event === 'travel' || low)
      glide(output, t, low ? 190 : 280, low ? 55 : 840, 0.14, 0.48)
    if (event === 'break') glide(output, t, 1320, 350, 0.09, 0.13)
    notes.forEach((n, i) => {
      const f = frequency(key + n + index * 2 + (event === 'break' ? 12 : 0))
      const at = t + i * (event === 'break' ? 0.062 : low ? 0.145 : 0.092)
      voice(output, at, f, 0.105, 0.78, low ? 'triangle' : 'sine')
      voice(output, at, f * 2.006, 0.024, 0.43)
      voice(output, at + 0.165, f, 0.019, 0.5)
    })
  }
  function score(ms, world, boss = false, zoneMs = 20000) {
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
    const key = roots[world]
    const style = [0, 1, 2, 0, 3, 2, 1, 0, 2, 3, 3, 0, 1, 2, 3, 1, 1, 3][world]
    const act = Math.floor(ms / zoneMs)
    const quiet = !!narrator
    music.gain.setTargetAtTime(quiet ? 0.33 : 0.84, ctx.currentTime, 0.075)
    if (next * beat < ms - 100) next = Math.ceil(ms / beat)
    while (next * beat < ms + 220) {
      const t = ctx.currentTime + Math.max(0.01, (next * beat - ms) / 1000)
      const step = next % 8,
        bar = Math.floor(next / 8),
        chord =
          chords[
            boss
              ? [2, 4, 8, 5, 9, 11, 2, 7, 8, 9, 10, 11][bar % 12]
              : (bar + style * 3) % 12
          ]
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
      // Each region has a different accompaniment. Add a heartbeat
      // and a rising counter-melody as the spell releases.
      if (
        (boss || style === 3) &&
        (step === 0 || step === 4 || (boss && act >= 3 && step === 7))
      )
        glide(music, t, 148, 52, 0.11, 0.21)
      if (style === 1 && step % 2 === 1)
        voice(music, t, frequency(key + chord[2]), 0.032, 0.18, 'triangle')
      if (style === 2 && step === 0)
        voice(music, t, frequency(key + chord[3]), 0.038, 2.7, 'sine', 0.35)
      if (boss && step % 2 === 0)
        voice(
          music,
          t,
          frequency(key + chord[(step / 2 + act) % 4]),
          0.043,
          0.6,
          'triangle',
        )
      if (note != null && bar % 6 !== 5) {
        const hz = frequency(key + 12 + chord[note])
        voice(
          music,
          t,
          hz,
          0.055,
          style === 1 ? 0.38 : 0.73,
          style === 3 ? 'triangle' : 'sine',
        )
        if (style === 0) voice(music, t + 0.18, hz, 0.015, 0.5)
        voice(music, t, hz * 2, 0.008, 0.31)
      }
      next++
    }
  }
  function riffNote(bar, world, step) {
    return riffs[(world + Math.floor(bar / 3)) % riffs.length][step]
  }
  return { stop, toggle, score, chime, speak, hush, fx }
}
