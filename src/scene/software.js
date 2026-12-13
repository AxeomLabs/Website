// Orthographic software path for browsers without WebGL 2. It shares the
// actual Three.js transforms, joint poses, camera framing and scene timeline.
import { Matrix3, Vector3 } from 'three'

export function softwareRenderer(canvas, { globe, moon, robot, ring, marker, highlight, key }) {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) throw new Error('No canvas renderer')
  let width, height, scale, frame, rgba, depth, albedo
  const light = new Vector3(),
    normal = new Vector3(),
    point = new Vector3(),
    matrix = new Matrix3()
  const transformed = new WeakMap()
  const abort = new AbortController()
  fetch('/assets/lunar/lroc-1k.bin', { signal: abort.signal })
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .then((data) => {
      if (data?.byteLength === 524288) {
        albedo = new Uint8Array(data)
        api.refresh?.()
      }
    })
    .catch(() => {}) // Smooth shaded sphere remains usable without a map.

  function project(v) {
    return [width / 2 + v.x * scale, height / 2 - v.y * scale]
  }

  // Fill the visible triangles with a depth test and interpolated vertex light.
  function face(v, a, b, c, tint) {
    const x = v[a],
      y = v[a + 1],
      dx = v[b] - x,
      dy = v[b + 1] - y,
      ex = v[c] - x,
      ey = v[c + 1] - y
    const det = dx * ey - dy * ex
    if (det >= -0.00001) return
    const left = Math.max(0, Math.ceil(x + Math.min(0, dx, ex)))
    const right = Math.min(width - 1, Math.floor(x + Math.max(0, dx, ex)))
    const first = Math.max(0, Math.ceil(y + Math.min(0, dy, ey)))
    const end = Math.min(height - 1, Math.floor(y + Math.max(0, dy, ey)))
    if (left > right || first > end) return
    const du = ey / det,
      dv = -dy / det
    const za = v[a + 2],
      zb = v[b + 2] - za,
      zc = v[c + 2] - za
    const la = v[a + 3],
      lb = v[b + 3] - la,
      lc = v[c + 3] - la
    for (let row = first; row <= end; row++) {
      let u = ((left - x) * ey - (row - y) * ex) / det,
        w = ((row - y) * dx - (left - x) * dy) / det
      for (let i = row * width + left, last = row * width + right; i <= last; i++, u += du, w += dv) {
        if (u < -0.0001 || w < -0.0001 || u + w > 1.0001) continue
        const z = za + zb * u + zc * w
        if (z <= depth[i]) continue
        depth[i] = z
        const l = la + lb * u + lc * w
        rgba[4 * i] = l * tint[0]
        rgba[4 * i + 1] = l * tint[1]
        rgba[4 * i + 2] = l * tint[2]
        rgba[4 * i + 3] = 255
      }
    }
  }
  function mesh(obj) {
    if (!obj.isMesh) return
    const g = obj.geometry,
      material = obj.material
    const { position, normal: n } = g.attributes
    let v = transformed.get(g)
    if (!v) {
      v = new Float32Array(4 * position.count)
      transformed.set(g, v)
    }
    matrix.getNormalMatrix(obj.matrixWorld)
    const exposure = Math.sqrt(key.intensity / 3)
    const metal = material.metalness || 0
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(obj.matrixWorld)
      normal.fromBufferAttribute(n, i).applyNormalMatrix(matrix)
      const d = Math.max(0, normal.dot(light))
      const spec = Math.max(0, 2 * d * normal.z - light.z) ** 14
      v[4 * i] = width / 2 + point.x * scale
      v[4 * i + 1] = height / 2 - point.y * scale
      v[4 * i + 2] = point.z
      v[4 * i + 3] = material.isMeshBasicMaterial
        ? 1
        : exposure * (0.27 + 0.73 * d + 0.24 * (1 - Math.abs(normal.z)) + metal * spec)
    }
    const color = material.color.clone().convertLinearToSRGB()
    const tint = [color.r * 240, color.g * 251, color.b * 271]
    const ix = g.index?.array
    for (let i = 0; i < (ix?.length ?? position.count); i += 3) {
      face(v, 4 * (ix ? ix[i] : i), 4 * (ix ? ix[i + 1] : i + 1), 4 * (ix ? ix[i + 2] : i + 2), tint)
    }
  }
  function sphere() {
    const [cx, cy] = project(globe.position),
      radius = scale * globe.scale.x
    const { eclipse, horizon, fade } = moon.material.uniforms
    const inv = matrix.setFromMatrix4(moon.matrixWorld).invert().multiplyScalar(globe.scale.x).elements
    const t = horizon.value,
      e = eclipse.value
    light
      .set(-0.86 + 1.42 * t, 0.59 + 0.23 * t, 0.11 - 0.43 * t)
      .normalize()
      .lerp(new Vector3(-0.09, 0.12, -1), e)
      .normalize()
    for (let y = Math.max(0, Math.ceil(cy - radius)); y < Math.min(height, cy + radius); y++) {
      const ny = (cy - y) / radius,
        span = Math.sqrt(1 - ny * ny) * radius
      for (let x = Math.max(0, Math.ceil(cx - span)); x < Math.min(width, cx + span); x++) {
        const nx = (x - cx) / radius,
          nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
        const u = inv[0] * nx + inv[3] * ny + inv[6] * nz
        const v = inv[1] * nx + inv[4] * ny + inv[7] * nz
        const w = inv[2] * nx + inv[5] * ny + inv[8] * nz
        const col = Math.floor(Math.atan2(w, -u) * 162.97466) & 1023
        const row = Math.min(511, Math.floor(Math.acos(Math.max(-1, Math.min(1, v))) * 162.97466))
        const tex = albedo ? albedo[row * 1024 + col] : 139
        const sunlight = Math.max(0, nx * light.x + ny * light.y + nz * light.z)
        const lit = ((tex * tex) / 255) * (1.77 * Math.pow(sunlight, 0.67) + 0.028)
        const rim = (1 - nz) ** 5 * (24 + 185 * e)
        const i = 4 * (y * width + x),
          f = fade.value
        rgba[i] = (lit * 0.94 + 5 + rim * 0.54) * f + rgba[i] * (1 - f)
        rgba[i + 1] = (lit + 8 + rim * 0.76) * f + rgba[i + 1] * (1 - f)
        rgba[i + 2] = (lit * 1.08 + 14 + rim) * f + rgba[i + 2] * (1 - f)
        rgba[i + 3] = 255 * f + rgba[i + 3] * (1 - f)
      }
    }
  }
  const api = {
    dispose() {
      abort.abort()
      api.refresh = null
    },
    setPixelRatio() {},
    setSize(w, h) {
      const ratio = Math.min(1, Math.sqrt(560000 / (w * h)))
      width = canvas.width = Math.round(w * ratio)
      height = canvas.height = Math.round(h * ratio)
      scale = height / 2
      frame = ctx.createImageData(width, height)
      rgba = frame.data
      depth = new Float32Array(width * height)
    },
    render(scene) {
      scene.updateMatrixWorld()
      rgba.fill(0)
      if (robot.visible) {
        depth.fill(-Infinity)
        light.copy(key.position).normalize()
        robot.traverseVisible(mesh)
      }
      if (globe.visible) sphere()
      ctx.putImageData(frame, 0, 0)
      if (globe.visible && ring.visible) {
        const line = ring.children[0]
        ctx.beginPath()
        const vertices = line.geometry.attributes.position
        for (let i = 0; i < vertices.count; i++) {
          point.fromBufferAttribute(vertices, i).applyMatrix4(line.matrixWorld)
          const [x, y] = project(point)
          if (
            point.z < globe.position.z &&
            Math.hypot(point.x - globe.position.x, point.y - globe.position.y) < globe.scale.x
          )
            ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = 'rgba(172,202,235,' + line.material.opacity + ')'
        ctx.stroke()
        const [x, y] = project(marker.getWorldPosition(point))
        ctx.fillStyle = '#deefff'
        ctx.beginPath()
        ctx.arc(x, y, 2 * marker.scale.x, 0, Math.PI * 2)
        ctx.fill()
      }
      if (highlight.mesh.visible) {
        const [x, y] = project(highlight.mesh.position),
          r = scale * 0.28 * highlight.mesh.scale.x
        const glow = ctx.createRadialGradient(x, y, 0, x, y, r)
        glow.addColorStop(0, 'white')
        glow.addColorStop(0.18, '#abcfff88')
        glow.addColorStop(1, '#77adff00')
        ctx.globalAlpha = Math.min(1, highlight.mesh.material.uniforms.intensity.value)
        ctx.fillStyle = glow
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
        ctx.globalAlpha = 1
      }
    },
  }
  return api
}
