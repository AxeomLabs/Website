import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Each pivot's local Y axis follows the next link. Dimensions are illustrative.
export function makeArm(simple = false) {
  const root = new T.Group()
  const metal = (color, metalness, roughness) => new T.MeshStandardMaterial({ color, metalness, roughness })
  const enamel = metal(0xd3d9df, 0.35, 0.33)
  const silver = metal(0xb1b9c3, 0.91, 0.23)
  const titanium = metal(0x657181, 0.78, 0.27)
  const carbon = metal(0x171d26, 0.62, 0.32)
  const rubber = metal(0x080b0f, 0.12, 0.58)
  const light = new T.MeshBasicMaterial({ color: 0xa9e1ff })
  const shapes = new Map()
  function attach(parent, obj, x, y, z) {
    parent.add(obj)
    obj.position.set(x, y, z)
    return obj
  }
  function part(parent, key, shape, mat, x, y, z) {
    if (!shapes.has(key)) shapes.set(key, shape())
    return attach(parent, new T.Mesh(shapes.get(key), mat), x, y, z)
  }
  function cylinder(parent, mat, r, h, x, y, z, front = false, top = r, sides = 48) {
    if (simple) sides = Math.min(sides, 20)
    const m = part(
      parent,
      ['c', r, h, top, sides].join(),
      () => new T.CylinderGeometry(top, r, h, sides),
      mat,
      x,
      y,
      z,
    )
    if (front) m.rotation.x = Math.PI / 2
    return m
  }
  function box(parent, mat, w, h, d, x, y, z, r = 0.02) {
    return part(
      parent,
      ['b', w, h, d, r].join(),
      () => new RoundedBoxGeometry(w, h, d, simple ? 1 : 2, r),
      mat,
      x,
      y,
      z,
    )
  }
  function cable(parent, points, r, material) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    parent.add(new T.Mesh(new T.TubeGeometry(curve, simple ? 14 : 36, r, simple ? 5 : 10, false), material))
  }
  function flange(parent, rad, z) {
    cylinder(parent, titanium, rad, 0.048, 0, 0, z, true)
    cylinder(parent, silver, rad * 0.9, 0.023, 0, 0, z + 0.032, true)
    cylinder(parent, carbon, rad * 0.69, 0.035, 0, 0, z + 0.056, true)
    cylinder(parent, titanium, rad * 0.55, 0.035, 0, 0, z + 0.061, true)
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5,
        x = Math.sin(angle) * rad * 0.8,
        y = Math.cos(angle) * rad * 0.8
      cylinder(parent, rubber, 0.017, 0.009, x, y, z + 0.045, true, 0.017, 6)
    }
  }
  function pivot(parent, x, y, size) {
    const group = attach(parent, new T.Group(), x, y, 0)
    const body = attach(group, new T.Group(), 0, 0, 0)
    body.scale.setScalar(size)
    cylinder(body, enamel, 0.3, 0.48, 0, 0, 0, true)
    for (const side of [-1, 1]) {
      const cap = attach(body, new T.Group(), 0, 0, 0)
      if (side < 0) cap.rotation.y = Math.PI
      cylinder(cap, carbon, 0.283, 0.048, 0, 0, 0.245, true)
      flange(cap, 0.262, 0.285)
      cylinder(cap, light, 0.108, 0.007, 0, 0, 0.365, true)
      cylinder(cap, carbon, 0.102, 0.014, 0, 0, 0.37, true)
      cylinder(cap, silver, 0.043, 0.006, 0, 0, 0.378, true)
    }
    return group
  }
  function link(parent, length, width) {
    const frame = attach(parent, new T.Group(), 0, 0, 0)
    frame.scale.set(width, 1, width)
    box(frame, carbon, 0.39, length, 0.41, 0, length / 2, 0, 0.065)
    for (const side of [-1, 1]) {
      const p = attach(frame, new T.Group(), 0, 0, 0)
      if (side < 0) p.rotation.y = Math.PI
      box(p, enamel, 0.51, length - 0.18, 0.185, 0, length / 2, 0.139, 0.08)
      box(p, titanium, 0.105, length - 0.56, 0.018, 0.103, length / 2, 0.23, 0.008)
      box(p, carbon, 0.079, length - 0.595, 0.012, 0.103, length / 2, 0.239, 0.005)
      for (const y of [0.32, length - 0.32]) cylinder(p, silver, 0.019, 0.01, 0.103, y, 0.247, true, 0.019, 6)
      for (let i = 0; i < 7; i++) box(p, carbon, 0.11, 0.018, 0.009, -0.084, 0.31 + i * 0.042, 0.232, 0.004)
      cylinder(p, silver, 0.045, length - 0.28, 0.249, length / 2, 0)
      for (const y of [0.26, length - 0.26]) cylinder(p, titanium, 0.073, 0.15, 0.249, y, 0)
    }
  }
  const mount = attach(root, new T.Group(), 0.66, -1.4, 0)
  for (const [mat, r, h, y, top] of [
    [carbon, 0.59, 0.1, 0],
    [silver, 0.58, 0.045, 0.062],
    [enamel, 0.51, 0.19, 0.17, 0.44],
    [titanium, 0.43, 0.06, 0.28],
    [carbon, 0.405, 0.06, 0.34],
    [light, 0.409, 0.013, 0.37],
    [silver, 0.395, 0.065, 0.409],
    [enamel, 0.38, 0.24, 0.54, 0.3],
  ])
    cylinder(mount, mat, r, h, 0, y, 0, false, top)
  for (let i = 0; i < 16; i++)
    cylinder(
      mount,
      carbon,
      0.022,
      0.025,
      0.542 * Math.sin((i * Math.PI) / 8),
      0.092,
      0.542 * Math.cos((i * Math.PI) / 8),
      false,
      0.022,
      6,
    )
  const shoulder = pivot(mount, 0, 0.68, 1.12)
  link(shoulder, 1.37, 1.1)
  const elbow = pivot(shoulder, 0, 1.37, 0.98)
  link(elbow, 1.8, 0.83)
  const wrist = pivot(elbow, 0, 1.8, 0.76)
  for (const dz of [-0.055, 0.055]) {
    cable(
      shoulder,
      [
        [0.35, 0.08, dz],
        [0.49, 0.23, dz],
        [0.45, 1.14, dz],
        [0.35, 1.42, dz],
        [0.23, 1.53, dz],
      ],
      0.048,
      rubber,
    )
    cable(
      elbow,
      [
        [0, -0.16, -0.23],
        [0.32, 0.04, -0.23],
        [0.38, 0.36, -0.12],
        [0.35, 1.33, -0.1],
        [0.22, 1.7, -0.1],
      ].map(([x, y, z]) => [x, y, z + dz]),
      0.042,
      carbon,
    )
  }
  for (const [mat, r, h, y, top] of [
    [enamel, 0.212, 0.36, 0.26, 0.17],
    [carbon, 0.171, 0.065, 0.455],
    [titanium, 0.175, 0.035, 0.494],
    [silver, 0.154, 0.105, 0.55],
    [carbon, 0.16, 0.055, 0.625],
    [light, 0.165, 0.012, 0.66],
    [titanium, 0.17, 0.045, 0.69],
  ])
    cylinder(wrist, mat, r, h, 0, y, 0, false, top)
  const head = attach(wrist, new T.Group(), 0, 0.714, 0)
  box(head, carbon, 0.57, 0.155, 0.28, 0, 0.08, 0, 0.035)
  box(head, titanium, 0.535, 0.096, 0.025, 0, 0.085, 0.139, 0.012)
  box(head, carbon, 0.29, 0.055, 0.03, 0, 0.085, 0.142, 0.008)
  for (let i = 0; i < 4; i++) box(head, light, 0.032, 0.018, 0.008, i * 0.048 - 0.073, 0.085, 0.158, 0.002)
  for (const x of [-0.22, 0.22]) cylinder(head, silver, 0.022, 0.015, x, 0.085, 0.155, true, 0.022, 6)
  for (const z of [-0.084, 0.084]) cylinder(head, silver, 0.025, 0.56, 0, 0.183, z).rotation.z = Math.PI / 2
  const fingers = [-1, 1].map((sign) => {
    const finger = attach(head, new T.Group(), sign * 0.19, 0, 0)
    if (sign === -1) finger.rotation.y = Math.PI
    box(finger, titanium, 0.136, 0.112, 0.235, 0, 0.207, 0, 0.016)
    // The angled shank seats inside the pad. Leave clearance on both faces
    // and the outer edge so the white and black surfaces never share a plane.
    box(finger, enamel, 0.097, 0.26, 0.16, 0.019, 0.355, 0, 0.025).rotation.z = 0.18
    box(finger, carbon, 0.126, 0.18, 0.186, -0.0005, 0.538, 0, 0.01)
    box(finger, silver, 0.023, 0.174, 0.155, -0.066, 0.54, 0, 0.006)
    for (let i = 0; i < 6; i++) box(finger, rubber, 0.025, 0.014, 0.145, -0.073, 0.475 + i * 0.026, 0, 0.002)
    for (const z of [-0.084, 0.084]) cylinder(finger, carbon, 0.027, 0.012, 0.028, 0.319, z, true, 0.027, 6)
    return finger
  })
  return {
    root,
    jointCenter() {
      return root.parent.worldToLocal(elbow.localToWorld(new T.Vector3(0, 0, 0.365)))
    },
    pose(t, angle, tilt, grip, extension = 0) {
      root.rotation.set(0.16 + tilt, 0.44 + angle - 0.9 * t, 0, 'YXZ')
      shoulder.rotation.z = -0.33 + 0.4 * t - 0.12 * extension
      elbow.rotation.z = 1.26 - 0.28 * t + 0.31 * extension - shoulder.rotation.z
      wrist.rotation.z = 2.57 + 0.32 * t + 0.25 * extension - shoulder.rotation.z - elbow.rotation.z
      head.rotation.y = 0.24 - 0.7 * t
      fingers.forEach((finger, i) => (finger.position.x = (i ? 1 : -1) * (0.192 - grip * 0.098)))
      root.updateMatrixWorld()
      return root.parent.worldToLocal(head.localToWorld(new T.Vector3(0, 0.2, 0)))
    },
  }
}
