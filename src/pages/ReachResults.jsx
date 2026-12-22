import { InlineFilm, ExpandFilm } from '../components/FilmPlayer'
import { useState } from 'react'

// Thon Doe archive, simulation P02. See the measured summaries listed in IMAGE_SOURCES.md.
const runs = [
  { label: 'P01', target: 'Fixed, +20 mm', peak: 0, duration: 0, outcome: 'Missed' },
  { label: 'P02', target: 'Fixed, +20 mm', peak: 6.808128556244571, duration: 0.977, outcome: 'Held' },
  { label: 'P02', target: 'Moving, +20 mm', peak: 6.767614443146275, duration: 0.896, outcome: 'Held' },
  { label: 'P02', target: 'Fixed, +240 mm', peak: 0, duration: 0, outcome: 'Declined' },
]
const metrics = {
  peak: { name: 'Peak force', units: 'N', max: 8, digits: 2 },
  duration: { name: 'Contact time', units: 's', max: 1, digits: 3 },
}

export default function ReachResults() {
  const [key, setKey] = useState('peak')
  const metric = metrics[key]
  return (
    <>
      <h2>Simulation results</h2>
      <figure>
        <InlineFilm
          aria-label="Thon Doe P02 walking up to a moving panel and touching it in simulation"
          preload="none"
          poster="/news/thon-doe-p02.jpg"
          src="/news/thon-doe-p02.mp4"
        />
        <ExpandFilm to="/watch-reach" />
        <figcaption>
          Thon Doe starts reaching during the last step. The panel moves 20 mm away and stops before
          contact. After releasing it, Thon Doe shifts weight to the right leg. MuJoCo simulation at
          recorded speed.
        </figcaption>
      </figure>
      <div className="reach-chart">
        <div className="reach-heading">
          <h3>Right hand contact</h3>
          <div className="reach-select" role="group" aria-label="Measurement">
            {Object.entries(metrics).map(([value, data]) => (
              <button key={value} type="button" aria-pressed={key === value} onClick={() => setKey(value)}>
                {data.name}
              </button>
            ))}
          </div>
        </div>
        <table>
          <caption>{metric.name} by simulation and panel position</caption>
          <thead>
            <tr>
              <th scope="col">Run</th>
              <th scope="col">Panel</th>
              <th scope="col">Outcome</th>
              <th scope="col" aria-live="polite">
                {metric.name}
              </th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr key={run.label + run.target}>
                <th scope="row">{run.label}</th>
                <td>{run.target}</td>
                <td>{run.outcome}</td>
                <td>
                  <div>
                    <svg aria-hidden="true" width="100%" height="10">
                      <rect width="100%" height="10" fill="var(--line)" />
                      <rect width={(100 * run[key]) / metric.max + '%'} height="10" fill="currentColor" />
                    </svg>
                    {run[key].toFixed(metric.digits)} {metric.units}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Offsets are measured from the original panel position. Contact time counts force above 0.1 N. The
          simulation uses a single rigid hand surface.
        </p>
      </div>
    </>
  )
}
