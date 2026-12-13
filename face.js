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
  return {
    // near: where the brush cap or the last face was, as fractions of the
    // unmirrored frame. With several people in view, follow the player:
    // the large, central face that is closest to it.
    read(canvas, time, near) {
      const { width: w, height: h } = canvas
      let detection = null,
        best = 0
      for (const d of detector.detectForVideo(canvas, time).detections) {
        const box = d.boundingBox,
          size = box.width / w,
          x = (box.originX + box.width / 2) / w,
          y = (box.originY + box.height / 2) / h
        let score = size * (1 - Math.abs(x - 0.5))
        if (near)
          score *=
            1 +
            2 *
              Math.max(
                0,
                1 - Math.hypot(x - near.x, ((y - near.y) * h) / w) / (1.8 * size),
              )
        if (score > best) {
          best = score
          detection = d
        }
      }
      if (!detection) return null
      const [left, right, , mouth] = detection.keypoints
      const width = detection.boundingBox.width / canvas.width
      return {
        width,
        x: 1 - mouth.x,
        y: mouth.y,
        eyeSpan: Math.hypot(
          left.x - right.x,
          ((left.y - right.y) * canvas.height) / canvas.width,
        ),
        eyes: (left.y + right.y) * 0.5,
        center: 1 - (left.x + right.x) * 0.5,
        angle: Math.atan2(
          (left.y - right.y) * canvas.height,
          (right.x - left.x) * canvas.width,
        ),
      }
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
      const seen = (...ids) =>
        Math.min(...ids.map((i) => p[i].visibility ?? 1))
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
