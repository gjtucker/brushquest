import {
  FaceDetector,
  HandLandmarker,
  PoseLandmarker,
} from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'

export async function faceDetector() {
  const detector = await FaceDetector.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath: './face.tflite' },
      runningMode: 'VIDEO',
      minDetectionConfidence: 0.56,
    },
  )
  // If the normal pass misses the oval, magnify the central region for
  // the fixed-size model. Stretch local contrast on this scratch copy only.
  const focus = document.createElement('canvas')
  const ctx = focus.getContext('2d', { willReadFrequently: true })
  const levels = new Uint32Array(256)
  let stamp = -1
  function detect(canvas, time, near, scale = 1) {
    const { width: w, height: h } = canvas
    const map = (n) => 0.5 + (n - 0.5) * scale
    let best = null,
      high = 0
    // MediaPipe VIDEO expects strictly increasing integer timestamps.
    stamp = Math.max(Math.floor(time), stamp + 1)
    for (const d of detector.detectForVideo(canvas, stamp).detections) {
      const [left, right, , mouth] = d.keypoints
      const width = (d.boundingBox.width / w) * scale
      const x = map((left.x + right.x) / 2),
        eyes = map((left.y + right.y) / 2)
      // A nearby adult at the edge should not outrank the child in the oval,
      // even when the brush handle points towards that adult.
      const off = Math.hypot(x - 0.5, ((eyes - 0.41) * h) / w)
      let score = Math.min(0.42, width) ** 0.55 / (1 + 32 * off * off)
      if (near)
        score *=
          1 +
          0.55 *
            Math.max(
              0,
              1 -
                Math.hypot(x - near.x, ((map(mouth.y) - near.y) * h) / w) /
                  (1.8 * width),
            )
      if (score <= high) continue
      high = score
      best = {
        width,
        x: 1 - map(mouth.x),
        y: map(mouth.y),
        eyeSpan:
          scale * Math.hypot(left.x - right.x, ((left.y - right.y) * h) / w),
        eyes,
        center: 1 - x,
        angle: Math.atan2((left.y - right.y) * h, (right.x - left.x) * w),
      }
    }
    return best
  }
  return {
    read(canvas, time, near) {
      const { width: w, height: h } = canvas
      const first = detect(canvas, time, near)
      const centered = (f) =>
        Math.abs(f.center - 0.5) < 0.14 &&
        (Math.abs(f.eyes - 0.41) * h) / w < 0.16
      if (first && centered(first)) return first
      const scale = 0.68
      if (focus.width !== w || focus.height !== h) {
        focus.width = w
        focus.height = h
      }
      ctx.drawImage(
        canvas,
        ((1 - scale) * w) / 2,
        ((1 - scale) * h) / 2,
        w * scale,
        h * scale,
        0,
        0,
        w,
        h,
      )
      const frame = ctx.getImageData(0, 0, w, h),
        d = frame.data
      levels.fill(0)
      for (let i = 0; i < d.length; i += 16)
        levels[(d[i] + 2 * d[i + 1] + d[i + 2]) >> 2]++
      let dark = 0,
        light = 255
      for (let n = 0; dark < 128 && n < w * h * 0.005; dark++) n += levels[dark]
      for (let n = 0; light > dark && n < w * h * 0.005; light--)
        n += levels[light]
      const gain = Math.min(3, 218 / Math.max(1, light - dark))
      if (gain > 1.1) {
        for (let i = 0; i < d.length; i += 4) {
          d[i] = (d[i] - dark) * gain + 14
          d[i + 1] = (d[i + 1] - dark) * gain + 14
          d[i + 2] = (d[i + 2] - dark) * gain + 14
        }
        ctx.putImageData(frame, 0, 0)
      }
      const second = detect(focus, time, near, scale)
      return second && centered(second) ? second : first
    },
    close() {
      detector.close()
    },
  }
}

export async function handDetector() {
  const model = await HandLandmarker.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath: './hand.task' },
      runningMode: 'VIDEO',
      numHands: 1,
    },
  )
  return {
    read(canvas, time) {
      const points = model.detectForVideo(canvas, time).landmarks[0]
      if (!points) return null
      return {
        x: ((points[4].x + points[6].x + points[9].x) * canvas.width) / 3,
        y: ((points[4].y + points[6].y + points[9].y) * canvas.height) / 3,
      }
    },
    close() {
      model.close()
    },
  }
}

// Body landmarks find the brushing hand, and still find the head when the
// face detector loses it behind two fists and a brush.
export async function poseDetector() {
  const model = await PoseLandmarker.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath: './pose.task' },
      runningMode: 'VIDEO',
      numPoses: 1,
    },
  )
  return {
    read(canvas, time) {
      const p = model.detectForVideo(canvas, time).landmarks[0]
      if (!p) return null
      const seen = (...ids) => Math.min(...ids.map((i) => p[i].visibility ?? 1))
      const mid = (...ids) => ({
        x: ids.reduce((n, i) => n + p[i].x, 0) / ids.length,
        y: ids.reduce((n, i) => n + p[i].y, 0) / ids.length,
        seen: seen(...ids),
      })
      const aspect = canvas.height / canvas.width
      return {
        // Unmirrored fractions of the frame, like the cap position.
        mouth: mid(9, 10),
        eyes: mid(2, 5),
        eyeSpan: Math.hypot(p[2].x - p[5].x, (p[2].y - p[5].y) * aspect),
        angle: Math.atan2(
          (p[5].y - p[2].y) * canvas.height,
          (p[2].x - p[5].x) * canvas.width,
        ),
        ears: Math.hypot(p[7].x - p[8].x, (p[7].y - p[8].y) * aspect),
        head: seen(0, 2, 5),
        // Wrist and knuckles; the fist sits between them.
        hands: [mid(15, 17, 19, 21), mid(16, 18, 20, 22)],
      }
    },
    close() {
      model.close()
    },
  }
}
