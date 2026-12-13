import { bindStory } from '../scene/timeline'
import { createView, useModelEvents, mountModel } from '../scene/interact'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Label } from './Shared'

const steps = [
  ['hero', 'Overview'],
  ['the-lab', 'Our mission'],
  ['field', 'On Earth'],
  ['precision', 'In detail'],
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
        <div key={id} className="chapter-stop" aria-hidden="true" style={{ '--beat': i }} id={id} />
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
              <Label>Space robotics &amp; autonomy</Label>
              <h1>
                Robotics for the
                <br />
                next frontier<span>.</span>
              </h1>
              <p>
                We build robots for hazardous work on Earth, with a long-term goal of preparing outposts on
                the Moon and Mars.
              </p>
              <div className="actions">
                <a className="btn" href="#the-lab">
                  Our mission <Arrow direction="down" />
                </a>
                <Link className="inline" to="/contact">
                  Build with us <Arrow direction="diagonal" />
                </Link>
                <a className="inline film-link" href="/assets/mission.mp4">
                  Play 3D film <Arrow direction="diagonal" />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section className="chapter question" data-shot="the-lab">
          <div className="wrap">
            <div className="narrative">
              <Label>Our mission</Label>
              <h2>Who builds the first outpost?</h2>
              <p>
                Before a crew arrives, someone has to move supplies, assemble structures and check that
                everything works. We founded AxeomLabs in 2024 to put robots to work ahead of the crew.
              </p>
              <a href="#field" className="inline">
                Where we begin <Arrow direction="down" />
              </a>
            </div>
          </div>
        </section>
        <section className="chapter machine" data-shot="field">
          <div className="wrap">
            <div className="narrative">
              <Label>Our starting point</Label>
              <h2>First, the hard jobs here on Earth.</h2>
              <p>
                At a remote industrial site, even a routine repair can put someone in danger. We’re developing
                robots to inspect equipment and move heavy parts while the operator stays at a safe distance.
              </p>
              <a className="inline" href="#precision">
                Move closer <Arrow direction="down" />
              </a>
              {ready && <small className="mono">Robotic arm concept</small>}
            </div>
          </div>
        </section>
        <section className="chapter machine" data-shot="precision">
          <div className="wrap">
            <div className="narrative">
              <Label>Inside the task</Label>
              <h2>What does it take to grip a part?</h2>
              <p>
                The robot has to find the part, align its fingers and apply just enough force to hold it. Each
                move depends on the sensors, controls and mechanics working together.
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
