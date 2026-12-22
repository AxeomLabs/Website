// All inline clips share one viewport. Keep the same media element and playhead
// when it scrolls away. Native pause and graph scrubbing override autoplay.
const clips = new Map()
let active, frame, reduced, observer

function suspend(video) {
  const state = clips.get(video)
  if (!state) return
  if (!video.paused) {
    state.suspending = true
    video.pause()
  }
  if (active === video) active = null
}

function suspendAll() {
  for (const video of clips.keys()) suspend(video)
}

export function syncInlinePlayback(inline, expanded) {
  if (!inline || !expanded.readyState || expanded.error) return
  const state = clips.get(inline)
  if (state && (clips.get(expanded)?.paused || expanded.ended)) state.paused = true
  inline.currentTime = expanded.currentTime
}

function update() {
  frame = undefined
  if (document.hidden) return suspendAll()
  const modal = document.querySelector('dialog[open]')
  const top = modal ? 0 : Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom || 0)
  const bottom = window.innerHeight
  let next, best = -1
  for (const [video, state] of clips) {
    if (modal && !modal.contains(video)) continue
    const box = video.getBoundingClientRect()
    const height = Math.min(box.height, bottom - top)
    const visible = Math.max(0, Math.min(bottom, box.bottom) - Math.max(top, box.top))
    const fraction = height > 0 && box.width ? visible / height : 0
    if (!fraction) state.blocked = false
    if (fraction < (active === video ? .32 : .55)) continue
    const score = fraction - Math.abs((box.top + box.bottom - top - bottom) / (2 * bottom))
    if (score > best) {
      best = score
      next = video
    }
  }
  if (active && active !== next) suspend(active)
  if (!next || active === next) return
  const state = clips.get(next)
  if (state.paused || state.blocked || next.ended || next.error) return
  if (!state.explicit && (reduced?.matches || navigator.connection?.saveData)) return
  active = next
  next.play().catch(() => {
    // Native controls stay usable when a browser declines autoplay.
    if (active === next && next.paused) {
      active = null
      state.blocked = true
    }
  })
}

function schedule() {
  frame ??= requestAnimationFrame(update)
}

function visibility() {
  if (document.hidden) suspendAll()
  else schedule()
}

function preference() {
  if (reduced.matches && active && !clips.get(active)?.explicit) suspend(active)
  else schedule()
}

export function observeFilm(video, explicit = false) {
  const state = { explicit }
  function played() {
    if (active && active !== video) suspend(active)
    state.paused = state.blocked = false
    active = video
  }
  function paused() {
    if (!state.suspending && !video.ended && !document.hidden) state.paused = true
    state.suspending = false
    if (active === video && video.paused) active = null
  }
  if (!clips.size) {
    reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    reduced?.addEventListener?.('change', preference)
    window.addEventListener('scroll', schedule, {passive:true})
    window.addEventListener('resize', schedule)
    window.addEventListener('pagehide', suspendAll)
    window.addEventListener('pageshow', schedule)
    document.addEventListener('visibilitychange', visibility)
    if (window.ResizeObserver) observer = new ResizeObserver(schedule)
  }
  clips.set(video, state)
  observer?.observe(video)
  video.addEventListener('play', played)
  video.addEventListener('pause', paused)
  video.addEventListener('loadedmetadata', schedule)
  if (explicit) {
    cancelAnimationFrame(frame)
    update()
  }
  else schedule()
  return () => {
    video.removeEventListener('play', played)
    video.removeEventListener('pause', paused)
    video.removeEventListener('loadedmetadata', schedule)
    observer?.unobserve(video)
    suspend(video)
    clips.delete(video)
    if (clips.size) return schedule()
    observer?.disconnect()
    reduced?.removeEventListener?.('change', preference)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    window.removeEventListener('pagehide', suspendAll)
    window.removeEventListener('pageshow', schedule)
    document.removeEventListener('visibilitychange', visibility)
    cancelAnimationFrame(frame)
    frame = undefined
  }
}
