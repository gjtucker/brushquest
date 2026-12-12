import { FaceDetector, HandLandmarker } from '@mediapipe/tasks-vision'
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
    read(canvas, time) {
      const detection = detector.detectForVideo(canvas, time).detections[0]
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
