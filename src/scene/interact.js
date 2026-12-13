import { launch } from './stage'
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

export function createView() {
  return {
    progress: 0,
    x: 0,
    y: 0,
    spin: 0,
    tilt: 0,
    armAngle: 0,
    armTilt: 0,
    drag: false,
    closed: false,
    paused: false,
  }
}

export function useModelEvents(apiRef) {
  const getView = () => apiRef.current
  function rotate(dx, dy) {
    const c = getView()
    if (c.progress < 1.5) {
      c.spin += dx
      c.tilt = clamp(c.tilt + dy, -1.45, 1.45)
    } else {
      c.armAngle += dx
      c.armTilt = clamp(c.armTilt + dy, -0.85, 0.85)
    }
    c.redraw?.()
  }
  return {
    onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      getView().drag = [e.clientX, e.clientY]
    },
    onPointerMove(e) {
      const c = getView()
      if (!c.drag || !e.currentTarget.hasPointerCapture(e.pointerId)) return
      rotate((e.clientX - c.drag[0]) * 0.008, (e.clientY - c.drag[1]) * 0.006)
      c.drag = [e.clientX, e.clientY]
    },
    onLostPointerCapture() {
      getView().drag = false
      getView().redraw?.()
    },
    onKeyDown(e) {
      const offset = {
        ArrowLeft: [-0.2, 0],
        ArrowRight: [0.2, 0],
        ArrowUp: [0, -0.16],
        ArrowDown: [0, 0.16],
      }[e.key]
      if (offset) {
        e.preventDefault()
        rotate(...offset)
      }
    },
    reset() {
      Object.assign(getView(), { spin: 0, tilt: 0, armAngle: 0, armTilt: 0 })
      getView().redraw?.()
    },
  }
}

export function mountModel(surface, controls, ready, fallback) {
  let dispose
  function start(tryGpu) {
    if (controls.gone) return
    dispose?.()
    dispose = null
    const canvas = document.createElement('canvas')
    surface.replaceChildren(canvas)
    let context = null
    if (tryGpu) {
      try {
        context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
      } catch {
        // A browser can deny graphics access without returning a context.
      }
    }
    function failed() {
      if (controls.gone || surface.firstChild !== canvas) return
      if (context) start(false)
      else {
        dispose?.()
        surface.replaceChildren()
        fallback()
      }
    }
    if (context) canvas.addEventListener('webglcontextlost', failed, { once: true })
    try {
      const stop = launch(canvas, controls, ready, failed, context)
      dispose = () => {
        canvas.removeEventListener('webglcontextlost', failed)
        stop()
      }
    } catch {
      failed()
    }
  }
  // Let the pre-rendered layout paint before allocating graphics resources.
  const init = requestAnimationFrame(() => start(true))
  return () => {
    cancelAnimationFrame(init)
    controls.gone = true
    dispose?.()
    surface.replaceChildren()
  }
}
