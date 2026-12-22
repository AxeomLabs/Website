import { softwareRenderer } from './software'
import * as T from 'three'
import { ease } from './timeline'
import { makeGlint } from './optics'
import { makeArm } from './arm'

const mix = T.MathUtils.lerp

function lunarGlobe(color, relief) {
  const material = new T.ShaderMaterial({
    transparent: true,
    uniforms: {
      fade: { value: 1 },
      color: { value: color },
      relief: { value: relief },
      horizon: { value: 0 },
      eclipse: { value: 0 },
    },
    vertexShader: `
      varying vec2 tex;
      varying vec3 face, east;
      void main(){
        tex=uv;
        face=normalMatrix*normal;
        east=normalMatrix*normalize(vec3(normal.z,0.,-normal.x));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D color, relief;
      uniform float horizon, eclipse, fade;
      varying vec2 tex;
      varying vec3 face, east;
      void main(){
        vec3 N = normalize(face);
        vec3 T = normalize(east);
        vec3 B = cross(N,T);
        vec3 localNormal = texture2D(relief,tex).xyz*2.-1.;
        vec3 tilted = normalize(mat3(T,B,N)*vec3(localNormal.xy*1.4,localNormal.z));
        vec3 sun = normalize(mix(vec3(-.86,.59,.11),vec3(.56,.82,-.32),horizon));
        sun=normalize(mix(sun,vec3(-.09,.12,-1.),eclipse));
        float light = max(0.,dot(tilted,sun)) * smoothstep(-.14,.18,dot(N,sun));
        float albedo = texture2D(color,tex).g;
        float brightness = pow(max(.02,albedo),1.6);
        float edge = pow(1.-max(N.z,0.),5.);
        vec3 lit = brightness * vec3(.94,.987,1.06) * (1.72*pow(light,.67)+.022);
        vec3 bounce = vec3(.023,.041,.068)*max(0.,dot(tilted,vec3(.8,-.6,.22)));
        vec3 rgb=lit + bounce + vec3(.013,.017,.023) + edge*vec3(.11,.16,.22)*(.25+light);
        rgb=mix(rgb,vec3(.014,.024,.04)+vec3(.45,.72,1.)*pow(edge,1.35),smoothstep(.56,1.,eclipse));
        gl_FragColor=vec4(rgb,fade);
      }`,
  })
  return new T.Mesh(new T.SphereGeometry(1, 128, 88), material)
}

function stars() {
  const data = [],
    colors = []
  for (let i = 0; i < 1650; i++) {
    data.push(Math.random() * 8 - 4, Math.random() * 4 - 2, -6)
    const intensity = Math.pow(Math.random(), 6) * 0.59 + 0.023
    colors.push(intensity * 0.73, intensity * 0.86, intensity)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(data, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return new T.Points(
    geo,
    new T.PointsMaterial({ size: 1.45, vertexColors: true, transparent: true, opacity: 0.7 }),
  )
}

function orbit() {
  const ring = new T.Group()
  const path = new T.EllipseCurve(0, 0, 1.26, 1.26)
  const line = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(path.getPoints(320)),
    new T.LineBasicMaterial({
      color: 0xaacdef,
      transparent: true,
      opacity: 0.38,
    }),
  )
  const marker = new T.Group()
  for (const [radius, opacity] of [
    [0.012, 1],
    [0.024, 0.25],
    [0.047, 0.06],
  ]) {
    marker.add(
      new T.Mesh(
        new T.SphereGeometry(radius, 16, 12),
        new T.MeshBasicMaterial({ color: 0xd7efff, transparent: true, opacity }),
      ),
    )
  }
  ring.add(line, marker)
  ring.rotation.order = 'ZXY'
  return { ring, marker }
}

function pixel(values) {
  const map = new T.DataTexture(new Uint8Array(values), 1, 1)
  map.needsUpdate = true
  return map
}

export function launch(canvas, controls, onReady, onFailure, context) {
  const gpu = Boolean(context)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 50)
  camera.position.z = 15
  const viewer = controls.model
  let color = pixel([151, 151, 151, 255]),
    relief = pixel([128, 128, 255, 255])
  let disposed = false
  function release() {
    disposed = true
    scene.traverse((obj) => {
      obj.geometry?.dispose()
      obj.material?.dispose()
    })
    color.dispose()
    relief.dispose()
    renderer.dispose()
  }
  const sky = stars(),
    moon = lunarGlobe(color, relief),
    { ring, marker } = orbit()
  const globe = new T.Group()
  globe.add(moon, ring)
  const robot = new T.Group()
  // Build the articulated model on approach to the horizon, before its first shot.
  let arm
  const direct = (color, intensity, x, y, z) => {
    const light = new T.DirectionalLight(color, intensity)
    light.position.set(x, y, z)
    return light
  }
  const highlight = makeGlint()
  const key = direct(0xfff9ee, 3, -3, 5, 4)
  const rim = direct(0xaed9ff, 5, 2, 3, -3)
  const fill = new T.HemisphereLight(0xd9e8ff, 0x495569, 1.34)
  const side = direct(0x99caff, 1.4, 5, -1, 1)
  scene.add(highlight.mesh, globe, sky, robot, key, rim, fill, side)
  const renderer = gpu
    ? new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    : softwareRenderer(canvas, { globe, moon, robot, ring, marker, highlight, key })
  canvas.dataset.renderer = gpu ? 'webgl' : 'software'
  if (!gpu) renderer.refresh = request

  // Load independently. Missing terrain detail must not disable the Moon or arm.
  if (gpu && viewer !== 'arm') {
    const loader = new T.TextureLoader()
    const large =
      canvas.clientWidth * Math.min(devicePixelRatio, 1.6) > 1900 &&
      renderer.capabilities.maxTextureSize >= 4096
    for (const [field, file] of [
      ['color', 'lroc'],
      ['relief', 'lola'],
    ]) {
      const load = (suffix) => loader.loadAsync('/assets/lunar/' + file + suffix + '.webp')
      const result = large ? load('').catch(() => load('-2k')) : load('-2k')
      result
        .then((map) => {
          if (disposed) {
            map.dispose()
            return
          }
          map.wrapS = T.RepeatWrapping
          map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
          moon.material.uniforms[field].value.dispose()
          moon.material.uniforms[field].value = map
          if (field === 'color') color = map
          else relief = map
          request()
        })
        .catch(() => {}) // Retain the independent neutral texture for this channel.
    }
  }
  let aspect = 1,
    mobile = false,
    width = 0,
    height = 0
  let panX = 0,
    panY = 0,
    spin = 0,
    elevation = 0,
    grip = 0,
    clock = 0
  let lastProgress = -1
  let frame,
    last = 0,
    dirty = true,
    visible = !window.IntersectionObserver
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: false }
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!height || !width) return
    aspect = width / height
    mobile = width <= 700 && aspect < 1.15
    camera.left = -aspect
    camera.right = aspect
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio, Math.sqrt(2650000 / (width * height))))
    renderer.setSize(width, height, false)
    dirty = true
    request()
  }
  function draw(time) {
    frame = null
    if (!visible || document.hidden || disposed || controls.gone) return
    // Limit ambient orbit work while keeping scroll and drag input responsive.
    if (
      time - last < (gpu ? 30 : 40) &&
      !dirty &&
      !controls.drag &&
      controls.progress === lastProgress &&
      !viewer &&
      !controls.paused &&
      !reduced.matches
    ) {
      request()
      return
    }
    lastProgress = controls.progress
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) resize()
    const dt = Math.min(0.06, (time - last) / 1000)
    if (!reduced.matches && !controls.drag && !controls.paused) clock += dt
    last = time
    const lerp = reduced.matches ? 1 : 1 - Math.exp(-dt * 10)
    const p = controls.progress
    if (p >= 0.78 && !arm) {
      arm = makeArm(!gpu)
      robot.add(arm.root)
    }
    const point = reduced.matches ? 0 : 1
    panX = mix(panX, controls.x * point, lerp)
    panY = mix(panY, controls.y * point, lerp)
    spin = mix(spin, controls.spin, lerp)
    elevation = mix(elevation, controls.tilt, lerp)
    grip = mix(grip, controls.closed ? 1 : 0, lerp)
    const approach = ease(p, 0.17, 0.88)
    const eclipse = ease(p, 1.16, 1.5)
    const reveal = ease(p, 1.5, 1.82)
    const push = ease(p, 2.14, 2.86)
    const detail = viewer ? controls.focus : push
    const depart = ease(p, 3.13, 3.58)
    const rise = ease(p, 3.46, 3.77)
    const arc = Math.sin(push * Math.PI)
    const disc = Math.min(0.57, aspect * 0.78)
    const sweep = Math.sin(Math.PI * ease(p, 1.2, 1.8))
    const opening = p < 1.55
    const anchorX = mobile ? 0 : 0.505 * aspect
    const anchorY = mobile ? 0.434 : 0
    const retreat = ease(p, 2.06, 2.37)
    sky.position.set(-panX * 0.021 - 0.08 * approach, p * 0.12 - panY * 0.02, -1)
    sky.rotation.z = -0.095 * approach + 0.21 * eclipse
    sky.scale.setScalar(1 + 0.21 * approach + 0.05 * push)
    sky.material.opacity = 0.58 - 0.41 * reveal
    highlight.mesh.visible = false
    globe.visible = opening
    if (opening) {
      const radius = mobile ? Math.min(aspect * 0.76, 0.347) : Math.min(aspect * 0.426, 0.744)
      const horizon = Math.max(2.68, aspect * 1.77)
      const r = mix(mix(radius, horizon, approach), disc, eclipse)
      const zoom = Math.sin(approach * Math.PI)
      globe.scale.setScalar(r)
      globe.position.set(
        (mix(mobile ? 0 : 0.53 * aspect, 0, ease(p, 0.29, 0.8)) + panX * 0.022) * (1 - eclipse),
        mix(mobile ? 0.435 : -0.02, -0.258 - r, approach) + 0.32 * zoom - panY * 0.016 * (1 - eclipse),
        0,
      )
      // On the pullback lock the lit limb to the horizon, then resolve it into a disc.
      if (eclipse > 0) globe.position.y = mix(globe.position.y, 0, eclipse)
      moon.rotation.set(
        0.1 + elevation - panY * 0.055 - 0.33 * approach + 0.21 * eclipse,
        -1.27 + spin + panX * 0.072 + clock * 0.007 + 0.53 * approach + 0.49 * eclipse,
        -0.15 + 0.42 * approach + 0.24 * eclipse,
        'ZXY',
      )
      // Keep the lunar silhouette aligned with the elbow while its rim light travels.
      globe.position.z = 5 * ease(p, 1.25, 1.45)
      moon.material.uniforms.fade.value = 1 - ease(p, 1.46, 1.55)
      moon.material.uniforms.horizon.value = approach
      moon.material.uniforms.eclipse.value = eclipse
      if (viewer) {
        globe.position.set(0, 0, 0)
        globe.scale.setScalar(Math.min(0.88, aspect * 0.85) * controls.zoom)
      }
      const orbitFade = 1 - ease(approach, 0.035, 0.42)
      ring.visible = !viewer && orbitFade > 0
      ring.rotation.set(1.26 + panY * 0.085, 0, 0.43 + panX * 0.035 + 0.49 * approach)
      const phase = 3.65 + clock * 0.045 + spin * 0.4 + approach * 1.22
      marker.scale.setScalar(orbitFade)
      marker.position.set(1.26 * Math.cos(phase), 1.26 * Math.sin(phase), 0)
      ring.children[0].material.opacity = 0.39 * orbitFade
      if (!viewer) {
        const angle = mix(0.25, -0.76, eclipse)
        const strength =
          ease(approach, 0.47, 0.95) * (0.47 + 0.23 * Math.sin(approach * Math.PI) + 0.44 * eclipse)
        highlight.aim(
          globe.position.x + r * Math.sin(angle),
          globe.position.y + r * Math.cos(angle),
          strength,
          mobile ? 0.49 : 0.8,
        )
      }
    }

    robot.visible = p > 1.46 && rise < 1
    if (robot.visible) {
      const lightUp = viewer ? 1 : ease(p, 1.51, 1.75)
      const exposure = mix(0.004, 1, lightUp)
      key.intensity = 3 * exposure
      key.position.set(-3 + 7 * sweep - 1.6 * arc, 5, 4)
      side.intensity = 1.4 * exposure
      fill.intensity = 1.34 * exposure
      rim.intensity = (5 + 4 * arc) * exposure
      const angle = controls.armAngle + panX * 0.16
      const tilt = controls.armTilt - panY * 0.11
      const gripFinish = ease(p, 3.22, 3.47) * (1 - ease(p, 3.51, 3.69))
      const finish = ease(p, 3.08, 3.41)
      const directAngle = mix(-0.44, angle, reveal)
      const directTilt = mix(-0.16, tilt, reveal)
      const pivot = arm.pose(
        detail,
        mix(directAngle - 0.35 * arc, 0.46, finish),
        mix(directTilt + 0.12 * arc, -0.16, finish),
        mix(grip, 1, gripFinish),
        depart,
      )
      if (viewer) {
        const zoom = Math.min(aspect * 0.58, 0.545) * (1 + detail * 1.85)
        robot.scale.setScalar(zoom)
        robot.position.set(-mix(0.07, pivot.x, detail) * zoom, -pivot.y * detail * zoom, 0)
      } else {
        const base = mobile ? Math.min(aspect * 0.54, 0.232) : Math.min(aspect * 0.278, 0.468)
        const macro = disc / 0.294
        const scale = mix(macro, base, reveal) * (1 + 1.58 * detail) * (1 + 0.42 * depart)
        robot.scale.setScalar(scale)
        const joint = arm.jointCenter()
        // Track the real end effector during the entire dolly. Frame it first,
        // then tighten the lens, so the fingers never sweep through the paragraph.
        const track = ease(p, 2.18, 2.67)
        const cx = mix(joint.x, mix(0.07, pivot.x, track), reveal)
        const cy = mix(joint.y, mix(0, pivot.y, track), reveal)
        const x = anchorX * reveal * (1 - depart) - aspect * 0.135 * arc * retreat
        const y = anchorY * reveal * (1 - depart) + 0.06 * arc + 0.17 * depart + 2.18 * rise
        robot.position.set(x - cx * scale, y - cy * scale, 0)
        const lightAngle = -0.76 + 1.65 * ease(p, 1.5, 1.72)
        const jointRadius = scale * 0.294
        const hx = robot.position.x + joint.x * scale + jointRadius * Math.sin(lightAngle)
        const hy = robot.position.y + joint.y * scale + jointRadius * Math.cos(lightAngle)
        if (p < 1.78) highlight.aim(hx, hy, 0.91 * (1 - ease(p, 1.5, 1.735)), mobile ? 0.49 : 0.8)
        if (p > 3.25) {
          const glow = ease(p, 3.28, 3.47) * (1 - ease(p, 3.47, 3.76))
          highlight.aim(x, y - 0.33 * scale, glow * 0.64, mobile ? 0.43 : 0.74)
        }
      }
    }
    try {
      renderer.render(scene, camera)
    } catch {
      onFailure()
      return
    }
    if (dirty) {
      dirty = false
      onReady()
    }
    const moving =
      Math.abs(spin - controls.spin) +
        Math.abs(elevation - controls.tilt) +
        Math.abs(grip - Number(controls.closed)) +
        Math.abs(panX - controls.x * point) +
        Math.abs(panY - controls.y * point) >
      0.001
    if (!reduced.matches && (moving || (globe.visible && !controls.paused && !controls.drag))) request()
  }
  function request() {
    if (!disposed && frame == null && visible && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function visibility() {
    if (!document.hidden) request()
  }
  // Submit the camera and the chapter styles in the same animation frame.
  controls.drawStory = (time) => {
    if (frame != null) cancelAnimationFrame(frame)
    draw(time)
  }
  controls.redraw = request
  const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    request()
  })
  observer?.observe(canvas)
  const sizeObserver = window.ResizeObserver && new ResizeObserver(resize)
  if (sizeObserver) sizeObserver.observe(canvas)
  else window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', visibility)
  reduced.addEventListener?.('change', request)
  resize()
  return () => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    sizeObserver?.disconnect()
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', visibility)
    reduced.removeEventListener?.('change', request)
    release()
  }
}
