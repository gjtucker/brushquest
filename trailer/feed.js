// Runs in the page before the game. Replaces the webcam with the 3D stand-in,
// logs every sound the game schedules, and lets the capture script advance
// CSS and Web Animations one video frame at a time.
;(() => {
  window.__real = {
    setTimeout: window.setTimeout.bind(window),
    now: performance.now.bind(performance),
  }
  if (!localStorage.getItem('brushquest-v1'))
    localStorage.setItem(
      'brushquest-v1',
      JSON.stringify({ sound: true, voice: true, music: false }),
    )

  // Webcam
  let canvas, kid, track, video
  window.__kidState = { pose: 'idle', zone: 1 }
  window.__kidFrame = async (t) => {
    if (!kid) return
    Object.assign(kid.state, window.__kidState)
    kid.render(t)
    if (!track || track.readyState !== 'live') return
    track.requestFrame()
    // Let the frame reach the <video> before the game samples it.
    const shown = document.querySelector('video')
    if (shown?.requestVideoFrameCallback)
      await new Promise((done) => {
        shown.requestVideoFrameCallback(done)
        window.__real.setTimeout(done, 150)
      })
  }
  navigator.mediaDevices.getUserMedia = async () => {
    if (!kid) {
      canvas = document.createElement('canvas')
      canvas.width = 1280
      canvas.height = 720
      kid = window.KidFeed.createKid(canvas)
    }
    Object.assign(kid.state, window.__kidState)
    kid.render(window.__kidTime ?? 0)
    const stream = canvas.captureStream(0)
    track = stream.getVideoTracks()[0]
    // Keep delivering frames until play() resolves in the game.
    const prime = () => {
      if (track.readyState !== 'live' || window.__stepping) return
      track.requestFrame()
      window.__real.setTimeout(prime, 40)
    }
    prime()
    return stream
  }

  // Sound log: every oscillator voice and speech clip with its game time.
  const log = (window.__audioLog = [])
  const ramp = AudioParam.prototype.exponentialRampToValueAtTime
  AudioParam.prototype.exponentialRampToValueAtTime = function (value, time) {
    ;(this.__ramps ??= []).push([value, time])
    return ramp.call(this, value, time)
  }
  const connect = AudioNode.prototype.connect
  AudioNode.prototype.connect = function (to, ...rest) {
    if (this instanceof OscillatorNode) this.__amp = to
    if (to === this.context.destination) this.__output = true
    this.__bus = to
    return connect.call(this, to, ...rest)
  }
  const tone = OscillatorNode.prototype.start
  OscillatorNode.prototype.start = function (at = 0) {
    const amp = this.__amp,
      ramps = amp?.gain.__ramps
    if (ramps?.length >= 2)
      log.push({
        t: performance.now() + (at - this.context.currentTime) * 1000,
        hz: this.frequency.value,
        type: this.type,
        volume: ramps[0][0],
        attack: ramps[0][1] - at,
        span: ramps[1][1] - at,
        music: !amp.__bus?.__output,
      })
    return tone.call(this, at)
  }
  const clip = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...args) {
    log.push({ t: performance.now(), speech: this.buffer.duration })
    return clip.apply(this, args)
  }

  // Animations: hold everything and advance by exactly one frame per step.
  const held = new WeakSet()
  window.__stepAnimations = (dt) => {
    for (const a of document.getAnimations()) {
      if (!held.has(a)) {
        held.add(a)
        if (window.__stepping) a.currentTime = 0
        a.pause()
        continue
      }
      if (a.playState === 'finished') continue
      const end = a.effect?.getComputedTiming().endTime
      const next = (a.currentTime ?? 0) + dt
      if (Number.isFinite(end) && next >= end) a.finish()
      else a.currentTime = next
    }
    window.__stepping = true
  }

  // A soft ripple wherever the script taps, so the viewer can follow along.
  window.__tap = (x, y) => {
    const host = document.querySelector('dialog[open]') || document.body
    const dot = document.createElement('i')
    dot.style.cssText =
      'position:fixed;z-index:99999;width:64px;height:64px;margin:-32px;border-radius:50%;pointer-events:none;background:#ffffffb0;box-shadow:0 0 0 3px #ffffff,0 0 22px #5affe1;left:0;top:0'
    host.append(dot)
    const box = dot.getBoundingClientRect()
    dot.style.left = x - (box.left + 32) + 'px'
    dot.style.top = y - (box.top + 32) + 'px'
    const a = dot.animate(
      [
        { transform: 'scale(.35)', opacity: 0 },
        { transform: 'scale(.8)', opacity: 0.95, offset: 0.3 },
        { transform: 'scale(1.5)', opacity: 0 },
      ],
      { duration: 520, easing: 'ease-out', fill: 'both' },
    )
    a.onfinish = () => dot.remove()
  }
})()
