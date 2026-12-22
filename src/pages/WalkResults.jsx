import { useEffect, useRef, useState } from 'react'
import { InlineFilm, ExpandFilm, FilmLink } from '../components/FilmPlayer'
import runs from './walk-results.json'
import traces from './loads.json'

function Trial({ name }) {
  const run = runs[name]
  const data = traces[name]
  const [sample, setSample] = useState(0)
  const player = useRef(null)
  const last = data.length - 1
  const max = Math.ceil(Math.max(...data.flat()) / 100) * 100
  useEffect(() => {
    const video = player.current
    let id
    const update = () => {
      setSample(Math.min(last, Math.floor(video.currentTime * 50)))
      if (!video.paused && !video.ended) id = requestAnimationFrame(update)
    }
    function refresh() {
      cancelAnimationFrame(id)
      update()
    }
    video.addEventListener('play', refresh)
    video.addEventListener('seeked', refresh)
    return () => {
      cancelAnimationFrame(id)
      video.removeEventListener('play', refresh)
      video.removeEventListener('seeked', refresh)
    }
  }, [last])
  return <>
    <figure className="experiment">
      <InlineFilm ref={player} preload="metadata" poster={'/news/'+name+'.jpg'}
        src={'/news/'+name+'.mp4'} aria-label={run.name+' in simulation'} />
      <ExpandFilm to={'/watch-'+name} />
      <figcaption aria-live="polite">{run.caption}</figcaption>
    </figure>
    <div className="load-study">
      <div><strong>Foot loads</strong><span>{(0.4 + sample / 50).toFixed(2)} s</span></div>
      <div className="load-legend">
        <span>Left {data[sample][0].toFixed(1)} N</span>
        <span>Right {data[sample][1].toFixed(1)} N</span>
      </div>
      <div className="load-plot">
        <svg viewBox="0 0 600 140" preserveAspectRatio="none" role="img" aria-label="Left and right vertical support forces in newtons">
          <rect x={55*600/last} width={5*600/last} height="140" fill="#ffffff1c" />
          {[0,1].map(j=><polyline key={j} fill="none" stroke={j ? '#fbc090' : '#a5cef4'} strokeWidth="2"
            points={data.map((row,i)=>[i*600/last,139-row[j]*138/max].join(',')).join(' ')} />)}
          <line x1={sample*600/last} x2={sample*600/last} y1="0" y2="140" stroke="white"/>
        </svg>
        <input aria-label="Seek by ground force" type="range" min="0" max={last} value={sample}
          aria-valuetext={(0.4+sample/50).toFixed(2)+' seconds in simulation'}
          onChange={e=>{
            const i=Number(e.target.value)
            player.current.pause()
            player.current.currentTime=i/50+.001
            setSample(i)
          }}/>
      </div>
      <small>Drag across the graph to replay a moment. The shaded interval marks the push.</small>
    </div>
    <p>{run.note}</p>
  </>
}

export default function WalkResults() {
  const [key, select] = useState('step')
  return <>
    <h2>Watch the weight shift</h2>
    <p>Each run starts in the same stance. A sideways push lasts a tenth of a second. Watch the left foot as the load moves to the other leg.</p>
    <div className="run-switch" role="group" aria-label="Simulation replay">
      {Object.entries(runs).map(([id, r]) => <button type="button" key={id} aria-pressed={key===id} onClick={()=>select(id)}>{r.name}</button>)}
    </div>
    <div className="photo-links">
      {Object.entries(runs).map(([id, r]) => <FilmLink key={id} to={'/watch-'+id}>{r.name}</FilmLink>)}
    </div>
    <Trial key={key} name={key} />
  </>
}
