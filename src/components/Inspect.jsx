import { useEffect, useRef, useState } from 'react'
import { createView, useModelEvents, mountModel } from '../scene/interact'

function Turntable({ model }) {
  const [state, setState] = useState('loading')
  const [closed, setClosed] = useState(false)
  const canvas = useRef(null)
  const api = useRef(null)
  const events = useModelEvents(api)
  const arm = model === 'arm'
  useEffect(() => {
    const controls = { ...createView(), model, paused: true, progress: arm ? 2 : 0, zoom: 1, focus: 0 }
    api.current = controls
    return mountModel(
      canvas.current,
      controls,
      () => setState('ready'),
      () => setState('fallback'),
    )
  }, [arm, model])
  const title = arm ? 'Robotic arm concept' : 'Lunar surface'
  return (
    <>
      <h2 id="model-title">{title}</h2>
      <div className="model-display">
        {state === 'loading' && <p role="status">Loading the model…</p>}
        {state === 'fallback' && (
          <img
            src={'/assets/space/' + (arm ? 'robotic-arm-lab' : 'moon-surface') + '.jpg'}
            alt={arm ? 'Laboratory robot arm' : 'Moon craters'}
          />
        )}
        <div
          className="model-surface"
          role="group"
          ref={canvas}
          tabIndex={state === 'ready' ? 0 : -1}
          aria-label={title + '. Drag or use arrow keys to rotate.'}
          onPointerDown={events.onPointerDown}
          onPointerMove={events.onPointerMove}
          onLostPointerCapture={events.onLostPointerCapture}
          onKeyDown={events.onKeyDown}
        />
      </div>
      {state === 'ready' && (
        <>
          <div className="model-controls">
            <label>
              {arm ? 'Arm to gripper' : 'Zoom'}
              <input
                type="range"
                min="0"
                max="100"
                defaultValue="0"
                onChange={(e) => {
                  const value = Number(e.target.value) / 100
                  if (arm) api.current.focus = value
                  else api.current.zoom = 1 + value * 2.6
                  api.current.redraw()
                }}
              />
            </label>
            {arm && (
              <button
                onClick={() => {
                  api.current.closed = !closed
                  setClosed(!closed)
                  api.current.redraw()
                }}
              >
                {closed ? 'Open gripper' : 'Close gripper'}
              </button>
            )}
            <button onClick={events.reset}>Reset rotation</button>
          </div>
          <p>
            Drag or use the arrow keys to rotate.{' '}
            {arm ? 'Illustrative concept.' : 'Lunar data courtesy of NASA’s Scientific Visualization Studio.'}
          </p>
        </>
      )}
      {state === 'fallback' && <p>3D is unavailable here. Showing a reference photograph.</p>}
    </>
  )
}

export default function Inspect({ model }) {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className="btn inspect"
        onClick={() => {
          setOpen(true)
          dialog.current.showModal()
        }}
      >
        {model === 'arm' ? 'Inspect arm concept' : 'Explore the Moon'}
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          viewBox="0 0 24 24"
        >
          <path d="M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="model-title"
        className="model-dialog"
        onClose={() => setOpen(false)}
      >
        <button className="close" aria-label="Close model" onClick={() => dialog.current.close()}>
          ×
        </button>
        {open && <Turntable model={model} />}
      </dialog>
    </>
  )
}
