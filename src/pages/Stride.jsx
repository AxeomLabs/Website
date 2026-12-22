import { useEffect, useId, useRef, useState } from 'react'
import { FilmLink } from '../components/FilmPlayer'
import { projection } from './strideProjection'

// The first frame and CSS playback ship in the HTML. Replace them only once
// the live renderer has successfully drawn to a non-empty surface.
function WalkingPreview({ pauseRef, paused, article }) {
  const id = useId()
  return (
    <div className="walk-preview">
      <input className="walk-stop" id={id} type="checkbox" defaultChecked={paused} ref={pauseRef} aria-label="Pause walking preview" />
      <div className="walk-frame">
        <div className="walk-pose">
          <img src="/news/walk-pose.webp" width="384" height="480" fetchPriority="high"
            alt="Thon Doe walking in a point-cloud view of the simulation" />
          <span className="walk-loop" aria-hidden="true" />
        </div>
      </div>
      <label htmlFor={id}><span>Pause</span><span>Play</span></label>
      <FilmLink to={article ? '/watch-story-how-thon-doe-walks' : '/watch-walk'}>Watch simulation</FilmLink>
    </div>
  )
}

export default function Stride({ article }) {
  const surface = useRef(null)
  const slider = useRef(null)
  const previewPause = useRef(null)
  const pauseButton = useRef(null)
  const motion = useRef({ frame: 7, angle: .52 })
  const [paused, setPaused] = useState(false)
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    const canvas = surface.current
    const state = motion.current
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const controller = window.AbortController && new AbortController()
    let project, resizeObserver, viewportObserver, id, last
    let active = true, visible = true, ready = false
    function stop() {
      active = false
      controller?.abort()
      resizeObserver?.disconnect()
      viewportObserver?.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', schedule)
      reduce?.removeEventListener?.('change', preference)
      canvas.removeEventListener('contextlost', fail)
      cancelAnimationFrame(id)
      state.paint = state.schedule = undefined
    }
    function fail() {
      if (!active) return
      stop()
      setAvailable(false)
    }
    function paint() {
      if (!active || !project) return
      try {
        if (project(state.frame, state.angle) && !ready) {
          ready = true
          state.restoreFocus = document.activeElement === previewPause.current
          state.paused = Boolean(reduce?.matches || previewPause.current?.checked)
          setPaused(state.paused)
          setAvailable(true)
          schedule()
        }
      } catch {
        // Privacy settings and memory pressure can also revoke an existing canvas.
        fail()
      }
    }
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (!w || !h) return
      const scale = Math.min(2, window.devicePixelRatio || 1, 1250 / h, 1600 / w)
      const width = Math.round(scale * w), height = Math.round(scale * h)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      paint()
    }
    function tick(now) {
      if (!active || state.paused || !visible || document.hidden) return
      last ??= now
      if (now - last >= 32) {
        const steps = Math.floor((now - last) / 20)
        state.frame = (state.frame + steps) % 180
        last += steps * 20
        paint()
        if (slider.current) slider.current.value = state.frame
      }
      if (active) id = requestAnimationFrame(tick)
    }
    function schedule() {
      cancelAnimationFrame(id)
      last = undefined
      if (active && visible && ready && !state.paused && !document.hidden) id = requestAnimationFrame(tick)
    }
    function preference() {
      if (reduce.matches) setPaused(true)
    }
    async function start() {
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const response = await fetch('/news/stride.bin', { signal: controller?.signal, priority: 'high' })
      if (!response.ok) throw new Error('Motion unavailable')
      const bytes = await response.arrayBuffer()
      if (!active) return
      project = projection(bytes, ctx)
      state.paint = paint
      state.schedule = schedule
      if (window.ResizeObserver) {
        resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(canvas)
      } else window.addEventListener('resize', resize)
      if (window.IntersectionObserver) {
        viewportObserver = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          schedule()
        })
        viewportObserver.observe(canvas)
      }
      canvas.addEventListener('contextlost', fail)
      document.addEventListener('visibilitychange', schedule)
      reduce?.addEventListener?.('change', preference)
      resize()
    }
    start().catch(fail)
    return stop
  }, [])

  useEffect(() => {
    const state = motion.current
    state.paused = paused
    state.schedule?.()
  }, [paused])

  useEffect(() => {
    if (available && motion.current.restoreFocus) {
      pauseButton.current?.focus({ preventScroll: true })
      motion.current.restoreFocus = false
    }
  }, [available])

  function turn(delta) {
    const state = motion.current
    state.angle += delta
    state.paint?.()
  }
  return <figure className="stride">
    <canvas ref={surface} tabIndex={available ? 0 : -1} role="img" aria-hidden={!available}
      aria-label="Point study of Thon Doe walking. Drag horizontally or use left and right arrows to rotate."
      onPointerDown={e=>{
        if (!available || !e.isPrimary || e.button !== 0) return
        e.currentTarget.setPointerCapture?.(e.pointerId)
        motion.current.x=e.clientX
      }}
      onPointerMove={e=>{
        if(!e.currentTarget.hasPointerCapture?.(e.pointerId))return
        turn((e.clientX-motion.current.x)*.009)
        motion.current.x=e.clientX
      }}
      onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();turn(e.key==='ArrowLeft'?-.18:.18)
      }}}/>
    {!available && <WalkingPreview article={article} paused={paused} pauseRef={previewPause} />}
    {available && <figcaption>
      <button type="button" ref={pauseButton} onClick={()=>setPaused(v=>!v)} aria-label={paused?'Play motion':'Pause motion'}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={paused?'M3 1L15 8L3 15Z':'M3 1H6V15H3ZM10 1H13V15H10Z'}/>
        </svg>
      </button>
      <input ref={slider} aria-label="Scrub walking cycle" type="range" min="0" max="179" defaultValue={7}
        onChange={e=>{
          setPaused(true)
          const state=motion.current
          state.frame=Number(e.target.value)
          state.paint?.()
        }}/>
      <button type="button" onClick={()=>turn(Math.PI/4)} aria-label="Rotate viewpoint 45 degrees">Rotate ↻</button>
    </figcaption>}
  </figure>
}
