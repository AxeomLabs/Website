import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Arrow } from './Shared'
import { films } from '../films'
import { observeFilm, syncInlinePlayback } from './filmPlayback'

export function InlineFilm({ref, ...props}) {
  const local = useRef(null)
  const player = ref ?? local
  useLayoutEffect(() => {
    const video = player.current
    video.muted = true
    return observeFilm(video)
  }, [player, props.src])
  return <video {...props} ref={player} muted controls controlsList="nofullscreen" playsInline />
}

export function FilmLink({ to, children, className, ...props }) {
  const location = useLocation()
  const navigate = useNavigate()
  function open(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        !window.HTMLDialogElement?.prototype.showModal) return
    event.preventDefault()
    const inline = event.currentTarget.closest('figure')?.querySelector('video')
    const start = inline && !inline.ended ? inline.currentTime : 0
    event.currentTarget.focus({preventScroll:true})
    navigate(to, {state:{background:location, start}})
  }
  return <a className={className} href={to} onClick={open} {...props}>{children}</a>
}

export function ExpandFilm({ to }) {
  return <FilmLink to={to} className="expand-film" aria-label={'Expand video, '+films[to].title}>
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>
    </svg>
    Expand
  </FilmLink>
}

export default function FilmPlayer({ film, overlay }) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const dialog = useRef(null)
  const player = useRef(null)
  const [failed, setFailed] = useState(false)
  const close = () => navigate(-1)
  useLayoutEffect(() => {
    const modal = dialog.current
    const video = player.current
    video.muted = true
    if (!overlay) {
      const release = observeFilm(video, true)
      function escape(event) {
        if (event.key === 'Escape' && !document.fullscreenElement) window.location.assign(film.back)
      }
      window.addEventListener('keydown', escape)
      return () => {
        window.removeEventListener('keydown', escape)
        release()
      }
    }
    const trigger = document.activeElement
    const inline = trigger.closest('figure')?.querySelector('video')
    modal.showModal()
    if (state.start) video.currentTime = state.start
    const release = observeFilm(video, true)
    return () => {
      syncInlinePlayback(inline, video)
      release()
      modal.close()
      trigger.focus?.({preventScroll:true})
    }
  }, [overlay, state, film.back])

  const content = <>
    <div className="film-bar">
      {overlay ? <button type="button" onClick={close}>
        <Arrow direction="left" size={19}/> Back
      </button> : <a href={film.back}>
        <Arrow direction="left" size={19}/> Back to {film.label}
      </a>}
      <h1>{film.title}</h1>
      {overlay ? <button type="button" onClick={close} aria-label="Close video">
        <span aria-hidden="true">×</span>
      </button> : <a href={film.back} aria-label="Close video"><span aria-hidden="true">×</span></a>}
    </div>
    <div className="film-stage">
      <video ref={player} src={film.src} poster={film.poster} aria-label={film.title}
        preload="metadata" autoPlay={!overlay} muted playsInline controls controlsList="nofullscreen"
        onError={()=>setFailed(true)} />
      {failed && <div className="film-error" role="status">
        <p>This video couldn’t load.</p>
        <button type="button" onClick={()=>{
          setFailed(false)
          player.current.load()
          player.current.play().catch(()=>{})
        }}>Try again</button>
      </div>}
    </div>
  </>
  if (!overlay) return <main className="film-player">{content}</main>
  return <dialog ref={dialog} className="film-player" aria-label={film.title}
    onCancel={event=>{event.preventDefault();close()}}>{content}</dialog>
}
