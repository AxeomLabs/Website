// Chapter positions are measured in scroll intervals, independent of frame rate.
const stops = ['hero', 'the-lab', 'field', 'precision', 'selected-work']
const clamp = (value) => Math.max(0, Math.min(value, 1))
export const ease = (value, start = 0, end = 1) => {
  const t = clamp((value - start) / (end - start))
  return t * t * t * (10 + t * (-15 + t * 6))
}
const interpolate = (a, b, t) => a + (b - a) * t

export function bindStory(el, controls) {
  const stage = el.querySelector('.stage')
  const footer = el.querySelector('.stage-footer')
  const chapters = [...el.querySelectorAll('.chapter')]
  const markers = [...el.querySelectorAll('.chapter-stop')]
  const links = [...el.querySelectorAll('.chapter-nav a')]
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: false }
  let target = 0,
    position = 0,
    start = 0,
    stride = 1,
    last = 0,
    oldIndex = -1
  let raf,
    navigation,
    lastPaint = -1

  function paint(p, now) {
    if (lastPaint === p) return
    lastPaint = p
    const current = Math.min(3, Math.round(p))
    const reduced = media.matches
    const at = reduced ? current : p
    controls.progress = at
    if (current !== oldIndex) {
      oldIndex = current
      el.dataset.step = current
      links.forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'step')
        else link.removeAttribute('aria-current')
      })
    }
    for (const [i, panel] of chapters.entries()) {
      const arrival = at - i
      const incoming = arrival < 0
      // Delay the first arm title until the elbow has cleared the text column.
      const enter = i === 2 ? ease(arrival, -0.205, -0.015) : ease(arrival, -0.295, -0.065)
      const alpha = incoming ? enter : 1 - ease(arrival, 0.095, 0.317)
      if (!alpha && panel.style.opacity === '0') continue
      panel.style.opacity = alpha
      panel.toggleAttribute('data-current', alpha > 0.56)
      const shift = (1 - alpha) * (incoming ? 1 : -1)
      panel.style.setProperty('--shift', shift)
      panel.style.setProperty('--focus', Math.pow(1 - alpha, 2))
    }
    const exit = reduced ? 0 : ease(at, 3.18, 3.42)
    const gap = reduced ? 0 : Math.sin(Math.PI * ease(at, 1.22, 1.78))
    footer.style.opacity = (1 - exit) * (1 - gap * 0.7)
    footer.inert = exit > 0.85
    const tools = 1 - ease(Math.abs(at - current), 0.1, 0.29)
    footer.style.setProperty('--tool-opacity', tools)
    stage.style.setProperty('--sweep', ease(at, 1.32, 1.5) * (1 - ease(at, 1.5, 1.75)))

    stage.style.setProperty('--depart', ease(at, 3.47, 3.72))
    const armText =
      at > 1.5 ? Math.max(1 - ease(Math.abs(at - 2), 0.22, 0.36), 1 - ease(Math.abs(at - 3), 0.21, 0.36)) : 0
    stage.style.setProperty('--protect', armText)
    links.forEach((link, i) => link.style.setProperty('--portion', clamp(p - i)))
    if (now !== undefined) controls.drawStory?.(now)
    else controls.redraw?.()
  }

  function tick(now) {
    raf = 0
    const elapsed = Math.min(66, Math.max(1, now - last))
    last = now
    if (navigation) {
      const { from, to, began, duration } = navigation
      const t = clamp((now - began) / duration)
      // Ease into a steady travel speed and brake gently at the destination.
      const edge = Math.min(t, 1 - t)
      const travel = edge < 0.14 ? (edge * edge) / 0.28 : edge - 0.07
      const y = interpolate(from, to, t < 0.5 ? travel / 0.86 : 1 - travel / 0.86)
      window.scrollTo({ top: y, behavior: 'instant' })
      position = target = clamp((y - start) / (4 * stride)) * 4
      if (t >= 1) navigation = null
    } else {
      const delta = target - position
      const step = delta * (1 - Math.exp(-elapsed / 115))
      // Preserve native scrolling. Ease small jumps, catch up on big trackpad flings.
      const maxStep = elapsed * (0.00085 + Math.abs(delta) * 0.00175)
      position += Math.max(-maxStep, Math.min(maxStep, step))
      if (media.matches || Math.abs(delta) < 0.00045) position = target
      // The projects move with the page. Never hold the arm over their entrance.
      if (target > 3.06) position = Math.max(position, target - 0.045 - 0.6 * (1 - ease(target, 3.06, 3.51)))
      if (target < 0.015 || target > 3.98) position = target
    }
    if (navigation || position !== target) schedule()
    paint(position, now)
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(tick)
  }
  function scroll() {
    if (navigation) return
    target = clamp((window.scrollY - start) / (4 * stride)) * 4
    if (target !== position) schedule()
  }
  function viewportChanged() {
    // Mobile browsers resize the visual viewport as their toolbar collapses.
    if (markers[1].offsetTop !== stride) resize()
  }
  function resize() {
    start = el.getBoundingClientRect().top + window.scrollY
    stride = markers[1].offsetTop
    navigation = null
    position = target = clamp((window.scrollY - start) / (4 * stride)) * 4
    lastPaint = -1
    paint(position)
  }
  function cancel() {
    if (navigation) {
      navigation = null
      scroll()
    }
  }
  function jump(event) {
    const link = event.target.closest('a[href^="#"]')
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
      return
    const id = link.hash.slice(1)
    const index = stops.indexOf(id)
    if (index < 0) return
    event.preventDefault()
    const to = start + stride * index
    const from = window.scrollY
    if (location.hash !== link.hash) history.pushState(history.state, '', link.hash)
    if (media.matches || Math.abs(to - from) < 4) {
      window.scrollTo({ top: to, behavior: 'instant' })
      resize()
      return
    }
    navigation = {
      from,
      to,
      began: performance.now(),
      duration: 2050 + Math.min(4, Math.abs(to - from) / stride) * 1120,
    }
    schedule()
  }
  function focus(e) {
    const panel = e.target.closest('.chapter')
    if (panel && !panel.hasAttribute('data-current') && e.target.matches(':focus-visible')) {
      cancel()
      window.scrollTo({ top: start + chapters.indexOf(panel) * stride, behavior: 'instant' })
      resize()
    }
  }
  const observer = window.ResizeObserver && new ResizeObserver(resize)
  resize()
  observer?.observe(el)
  window.addEventListener('resize', viewportChanged)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('wheel', cancel, { passive: true })
  window.addEventListener('touchstart', cancel, { passive: true })
  window.addEventListener('keydown', cancel)
  window.addEventListener('popstate', cancel)
  media.addEventListener?.('change', resize)
  el.addEventListener('click', jump)
  el.addEventListener('focusin', focus)
  return () => {
    cancelAnimationFrame(raf)
    observer?.disconnect()
    window.removeEventListener('resize', viewportChanged)
    window.removeEventListener('scroll', scroll)
    window.removeEventListener('wheel', cancel)
    window.removeEventListener('touchstart', cancel)
    window.removeEventListener('keydown', cancel)
    window.removeEventListener('popstate', cancel)
    media.removeEventListener?.('change', resize)
    el.removeEventListener('click', jump)
    el.removeEventListener('focusin', focus)
  }
}
