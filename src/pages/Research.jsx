import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero, Label, Arrow, DetailList } from '../components/Shared'
import { techResearch, scienceResearch } from '../company'

export default function Research() {
  const [group, setGroup] = useState(0)
  return (
    <>
      <PageHero
        model="moon"
        label="Research"
        photo="moon-surface"
        title={
          <>
            When the
            <br />
            link drops.
          </>
        }
      >
        A rover loses contact with Earth halfway through a job. What can it finish on its own?
        When should it ask a nearby server for help, and when should it wait for the mission team?
      </PageHero>
      <section className="wrap band">
        <Label>Applied research</Label>
        <h2>What we’re trying to find out.</h2>
        <div className="research-grid">
          {techResearch.map((item) => (
            <article key={item.num}>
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
            <Label>Test scenarios</Label>
            <h2>What could go wrong?</h2>
            <div className="filters" role="group" aria-label="Filter test scenarios">
              {['Networks', 'Robots'].map((name, i) => (
                <button key={name} aria-pressed={group === i} onClick={() => setGroup(i)}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div>
            {[0, 1].map((i) => (
              <div key={i} className="research-areas" hidden={group !== i}>
                <DetailList items={scienceResearch.slice(i * 5, i * 5 + 5)} />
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
          <Label>Looking ahead</Label>
          <h2>Beyond Mars.</h2>
          <p>
            We want to help people travel between planets and, one day, between stars. The farther a
            crew gets from Earth, the longer it takes to hear back. We’re starting by asking what crews
            would need to plan a route, fix equipment and make decisions on their own.
          </p>
          <Link to="/systems" className="inline">
            Explore mission systems <Arrow />
          </Link>
        </div>
      </section>
    </>
  )
}
