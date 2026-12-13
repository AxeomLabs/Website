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
            Building for
            <br />
            the frontier.
          </>
        }
      >
        Our research starts with engineering problems on Earth. How can robots inspect infrastructure, move
        materials and build structures when people can’t be at the worksite?
      </PageHero>
      <section className="wrap band">
        <Label>Applied research</Label>
        <h2>Technology roadmap.</h2>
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
            <Label>Research areas</Label>
            <h2>Our focus.</h2>
            <div className="filters" role="group" aria-label="Filter areas">
              {['Applications', 'Development'].map((name, i) => (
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
            src="/assets/space/industrial-robot-arm.jpg"
            alt="Industrial robotic arm on a manufacturing line"
            loading="lazy"
          />
          <img
            src="/assets/space/robot-control-board.jpg"
            alt="Microchip and components on a control board"
            loading="lazy"
          />
        </div>
        <div>
          <Label>Our approach</Label>
          <h2>Testing for extreme conditions.</h2>
          <p>
            Our roadmap includes integrating prototypes and validating their performance in simulated extreme
            environments before pursuing flight qualification and mission partnerships.
          </p>
          <Link to="/systems" className="inline">
            Explore mission systems <Arrow />
          </Link>
        </div>
      </section>
    </>
  )
}
