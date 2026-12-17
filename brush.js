import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Local +X runs from the brush head toward the bottom. Looking straight
// at the cap, screen right is -Z, up is +Y. Locations estimated from the photo.
const spots = [
  [-0.23, 0.22, 0x23bc45],
  [0.37, -0.36, 0xffdf04],
  [-0.83, -0.19, 0x00acf2],
  [-0.19, -0.82, 0x885acf],
  [0.61, 0.52, 0x8865dd],
  [-0.72, 0.54, 0xffdc04],
  [0.72, -0.58, 0x069dcf],
]
export const bottomX = 3.94
export function toothbrush(skin, kind = 'dots') {
  const g = new T.Group()
  function plastic(color) {
    return new T.MeshStandardMaterial({ color, roughness: 0.34 })
  }
  const body = plastic(skin?.base ?? 0xe8312e),
    black = plastic(0x22212b),
    grip = plastic(skin?.grip ?? 0xffb52e),
    white = plastic(0xfffaf0),
    tuft = skin?.id ? plastic(skin.tuft) : black
  function add(geo, material, x, y = 0, z = 0) {
    const part = new T.Mesh(geo, material)
    part.position.set(x, y, z)
    g.add(part)
    return part
  }
  function profile(points, material) {
    const geometry = new T.LatheGeometry(
      points.map(([x, r]) => new T.Vector2(r, x)),
      32,
    )
    add(geometry, material, 0).rotation.z = -Math.PI / 2
  }
  const manual = kind === 'manual'
  const head = manual ? body : black
  add(new RoundedBoxGeometry(1.02, 0.37, 0.155, 4, 0.076), head, 0)
  profile(
    [
      [0.27, 0],
      [0.36, 0.073],
      [0.66, 0.079],
      [1.23, 0.125],
      [1.35, 0.15],
      [1.4, 0],
    ],
    head,
  )
  profile(
    [
      [1.18, 0],
      [1.2, 0.144],
      [1.26, 0.162],
      [1.36, 0.174],
      [1.38, 0],
    ],
    grip,
  )
  if (manual) {
    profile(
      [
        [1.25, 0],
        [1.26, 0.161],
        [1.7, 0.137],
        [2.2, 0.18],
        [3.65, 0.148],
        [4.08, 0.11],
        [4.18, 0],
      ],
      body,
    )
  } else {
    profile(
      [
        [1.31, 0],
        [1.32, 0.176],
        [1.45, 0.236],
        [1.8, 0.255],
        [3.45, 0.278],
        [3.78, 0.267],
        [3.92, 0.2],
        [3.96, 0],
      ],
      body,
    )
    const button = add(new T.SphereGeometry(1, 18, 12), grip, 1.74, 0, 0.23)
    button.scale.set(0.226, 0.115, 0.055)
  }
  if (skin?.dragon) {
    const scales = plastic(0x9c53dc)
    const gold = plastic(0xffbf53)
    const eyes = plastic(0xfff0ae)
    const eye = add(new T.SphereGeometry(0.31, 14, 10), scales, 0.93, 0, 0.15)
    eye.scale.set(1.48, 0.73, 0.71)
    for (const side of [-1, 1]) {
      const horn = add(new T.ConeGeometry(0.10, 0.32, 8), gold, 1.10, side * 0.17, 0.32)
      horn.rotation.x = Math.PI / 2
      const pupil = add(new T.SphereGeometry(0.061, 10, 8), eyes, 0.73, side * 0.14, 0.27)
      pupil.scale.set(1.3, 1, 0.65)
    }
    for (let i = 0; i < 5; i++) {
      const scale = add(new T.OctahedronGeometry(0.17), i % 2 ? scales : gold, 2 + i * 0.28, 0, 0.255)
      scale.scale.set(1.16, 0.65, 0.44)
    }
  }
  const cylinder = new T.CylinderGeometry(0.051, 0.047, 0.39, 9)
  for (let i = -4; i <= 4; i++)
    for (let j = -1; j <= 1; j++) {
      const strand = add(
        cylinder,
        Math.abs(i) > 2 || j === 0 ? tuft : white,
        i * 0.106,
        j * 0.104,
        -0.245,
      )
      strand.rotation.x = Math.PI / 2
    }
  if (kind === 'dots') {
    const radius = 0.451
    add(new T.SphereGeometry(radius, 36, 24), body, bottomX)
    const dot = new T.SphereGeometry(0.097, 16, 12)
    for (const [right, up, c] of spots) {
      const axial = Math.sqrt(1 - right ** 2 - up ** 2)
      add(
        dot,
        plastic(c),
        bottomX + radius * axial,
        radius * up,
        -radius * right,
      )
    }
    const recess = plastic(0x8b1418)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      add(
        new T.SphereGeometry(0.029, 10, 8),
        recess,
        bottomX + 0.385,
        0.204 * Math.sin(a),
        0.204 * Math.cos(a),
      )
    }
  }
  return g
}
