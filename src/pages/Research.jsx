import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero, Label, Arrow, DetailList } from '../components/Shared'
import { researchTopics, researchScenarios } from '../company'

export default function Research() {
  const [group, setGroup] = useState(0)
  return (
    <>
      <PageHero model="moon" label="Research" photo="moon-surface" title="Mission autonomy">
        Our research examines how much authority a mission team can delegate to local systems when
        communication with Earth is delayed or interrupted.
      </PageHero>
      <section className="wrap band">
        <Label>Research priorities</Label>
        <h2>Open engineering questions</h2>
        <div className="research-grid">
          {researchTopics.map((item) => (
            <article key={item.title}>
              <div className="mono">{item.label}</div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="muted band">
        <div className="wrap split">
          <div>
            <Label>Evaluation</Label>
            <h2>Proposed tests</h2>
            <div className="filters" role="group" aria-label="Filter proposed tests">
              {researchScenarios.map(({ group: name }, i) => (
                <button key={name} aria-pressed={group === i} onClick={() => setGroup(i)}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div>
            {researchScenarios.map(({ group: name, items }, i) => (
              <div key={name} className="research-areas" hidden={group !== i}>
                <DetailList items={items} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap band pair">
        <div className="double">
          <img
            src="/assets/space/planetary-rover-test.jpg"
            alt="Rover prototype at a test facility"
            loading="lazy"
          />
          <img
            src="/assets/space/outpost-analog.jpg"
            alt="Research station in a desert landscape"
            loading="lazy"
          />
        </div>
        <div>
          <Label>Human exploration</Label>
          <h2>Long-duration missions</h2>
          <p>
            As crews travel farther from Earth, they will need to plan routes, diagnose faults and
            maintain equipment with less support from mission control. These needs guide our research
            into local computing and robotic maintenance.
          </p>
          <Link to="/robotics" className="inline">
            Explore robotics <Arrow />
          </Link>
        </div>
      </section>
    </>
  )
}
