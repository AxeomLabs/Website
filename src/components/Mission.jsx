import { FilmLink } from './FilmPlayer'
import { brandText } from './brandText'
import { bindStory } from '../scene/timeline'
import { createView, useModelEvents, mountModel } from '../scene/interact'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Label } from './Shared'

const steps = [
  ['hero', 'Overview'],
  ['the-lab', 'Our mission'],
  ['field', 'Local mission control'],
  ['precision', 'Robotic assembly'],
]
function useMission(sectionRef, canvasRef, setReady, apiRef) {
  useEffect(() => {
    const el = sectionRef.current
    const surface = canvasRef.current
    const controls = createView()
    apiRef.current = controls
    const unbind = bindStory(el, controls)
    const motion = (event) => {
      if (event.pointerType !== 'mouse' || controls.drag) return
      controls.x = (event.clientX / innerWidth) * 2 - 1
      controls.y = (event.clientY / innerHeight) * 2 - 1
      controls.redraw?.()
    }
    el.addEventListener('pointermove', motion)
    const unmount = mountModel(
      surface,
      controls,
      () => setReady(true),
      () => {
        unbind()
        setReady(false)
      },
    )
    return () => {
      unmount()
      unbind()
      el.removeEventListener('pointermove', motion)
    }
  }, [sectionRef, canvasRef, setReady, apiRef])
}

export default function Mission() {
  const section = useRef(null)
  const canvas = useRef(null)
  const [ready, setReady] = useState(null)
  const [paused, setPaused] = useState(false)
  const [closed, setClosed] = useState(false)
  const api = useRef(null)
  useMission(section, canvas, setReady, api)

  const dragProps = useModelEvents(api)
  return (
    <div ref={section} className={'mission' + (ready ? ' rendered' : ready === false ? ' still' : '')}>
      {steps.map(([id], i) => (
        <div key={id} className={`chapter-stop beat-${i}`} aria-hidden="true" id={id} />
      ))}
      <div className="stage">
        <div className="stage-backdrop" />
        <div className="sky" aria-hidden="true" />
        <div className="model-surface" ref={canvas} aria-hidden="true" />
        <div className="eclipse" aria-hidden="true" />
        <div className="safety-light" aria-hidden="true" />
        {ready && (
          <div
            className="turntable"
            aria-hidden="true"
            onPointerDown={dragProps.onPointerDown}
            onPointerMove={dragProps.onPointerMove}
            onLostPointerCapture={dragProps.onLostPointerCapture}
          />
        )}
        <div className="wrap stage-footer">
          <nav className="chapter-nav" aria-label="Mission chapters">
            {steps.map(([id, name], i) => (
              <a key={id} href={'#' + id} aria-label={'Chapter 0' + (i + 1) + ', ' + name} title={name}>
                <span className="mono">0{i + 1}</span>
                <i />
              </a>
            ))}
          </nav>
          {ready && (
            <div className="stage-tools">
              <button
                className="mono reset-view"
                title="Use arrow keys to rotate. Click to reset."
                aria-label="Drag to rotate. Use arrow keys to rotate or activate to reset the view."
                onClick={dragProps.reset}
                onKeyDown={dragProps.onKeyDown}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 28"
                  fill="none"
                  stroke="currentColor"
                  width="27"
                  height="27"
                >
                  <circle cx="14" cy="14" r="8" opacity=".7" />
                  <path d="M6 10C-5 14 4 19 14 19S33 14 22 10M11 16l3 3-3 3" />
                </svg>
                Drag to rotate
              </button>
              <button
                className="motion-toggle"
                aria-label={paused ? 'Resume orbit' : 'Pause orbit'}
                onClick={() => {
                  api.current.paused = !paused
                  setPaused(!paused)
                  api.current.redraw?.()
                }}
              >
                <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d={paused ? 'M4 2L14 8L4 14Z' : 'M4 2h2.5v12H4zM10 2h2.5v12H10z'} />
                </svg>
              </button>
            </div>
          )}
        </div>
        <section className="chapter intro" data-shot="hero">
          <div className="wrap">
            <div className="hero-text">
              <Label>Communications &amp; computing</Label>
              <h1>
                Infrastructure
                <br />
                beyond Earth<span>.</span>
              </h1>
              <p>
                {brandText('AxeomLabs')} is designing orbital relays and local data centers for missions on the Moon and Mars.
              </p>
              <div className="actions">
                <a className="btn" href="#the-lab">
                  Our mission <Arrow direction="down" />
                </a>
                <Link className="inline" to="/systems">
                  Our systems <Arrow direction="diagonal" />
                </Link>
                <FilmLink className="inline film-link" to="/watch-mission">
                  Play 3D film <Arrow direction="diagonal" />
                </FilmLink>
              </div>
            </div>
          </div>
        </section>
        <section className="chapter question" data-shot="the-lab">
          <div className="wrap">
            <div className="narrative">
              <Label>Our mission</Label>
              <h2>One network for many missions.</h2>
              <p>
                The same relay could serve an initial lander and support rovers and crews on later missions.
                Our goal is to make that infrastructure available to space agencies and commercial operators.
              </p>
              <a href="#field" className="inline">
                Surface operations <Arrow direction="down" />
              </a>
            </div>
          </div>
        </section>
        <section className="chapter machine" data-shot="field">
          <div className="wrap">
            <div className="narrative">
              <Label>Mission operations</Label>
              <h2>Local control.</h2>
              <p>
                Radio signals take about 3 to 22 minutes to travel from Earth to Mars. A server on Mars
                could schedule tasks for robots within limits set by mission control.
              </p>
              <a className="inline" href="#precision">
                Robotic assembly <Arrow direction="down" />
              </a>
              {ready && <small className="mono">Robotic arm concept</small>}
            </div>
          </div>
        </section>
        <section className="chapter machine" data-shot="precision">
          <div className="wrap">
            <div className="narrative">
              <Label>Robotic assembly</Label>
              <h2>Before crews arrive.</h2>
              <p>
                The same network could support teams of robots as they assemble antennas, connect solar
                arrays and test the power supply at a future outpost.
              </p>
              <div className="actions">
                {ready && (
                  <button
                    className="btn grip"
                    onClick={() => {
                      api.current.closed = !closed
                      setClosed(!closed)
                      api.current.redraw?.()
                    }}
                  >
                    {closed ? 'Open gripper' : 'Close gripper'}{' '}
                    <span aria-hidden="true">{closed ? '↔' : '→←'}</span>
                  </button>
                )}
                <a href="#selected-work" className="inline">
                  Our work <Arrow direction="down" />
                </a>
              </div>
              {ready && <small className="mono">Gripper concept</small>}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
