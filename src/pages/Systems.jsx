import { Link } from 'react-router-dom'
import { PageHero, Label, DetailList, Arrow } from '../components/Shared'
import { domains, engineeringPhases } from '../company'

export default function Systems() {
  return (
    <>
      <PageHero model="arm" title="Robotic systems." label="Systems engineering" photo="robotic-arm-lab">
        A robot working far from its operator needs to sense its surroundings, make decisions and act
        reliably. We develop the hardware and software that bring those capabilities together.
      </PageHero>
      <section className="wrap band pair">
        <div>
          <Label>Embedded computing</Label>
          <h2>Robotics control systems.</h2>
          <p>
            We integrate sensors, controls and embedded computers into robotic platforms for precision work in
            remote and extreme environments.
          </p>
          <Link to="/contact" className="inline">
            Get in touch <Arrow direction="diagonal" />
          </Link>
        </div>
        <div className="crop">
          <img
            src="/assets/space/robot-control-board.jpg"
            alt="Components on a control board"
            loading="lazy"
          />
        </div>
      </section>
      <section className="muted band">
        <div className="wrap split">
          <div>
            <Label>Engineering domains</Label>
            <h2>System integration.</h2>
          </div>
          <DetailList items={domains} />
        </div>
      </section>
      <section className="wrap band" id="roadmap">
        <Label>Development roadmap</Label>
        <h2>Autonomous construction.</h2>
        <p>
          Our long-term goal is to develop robots that can build and maintain infrastructure for lunar and
          Martian exploration. The roadmap starts with robotic platforms and runs through testing, flight
          qualification and mission partnerships.
        </p>
        <div className="phases">
          <div className="mono">
            <span>Phase</span>
            <span>Focus</span>
            <span>Objective</span>
          </div>
          {engineeringPhases.map((row) => (
            <div key={row.env}>
              <h3>{row.env}</h3>
              <p>{row.primary}</p>
              <p>{row.chars}</p>
            </div>
          ))}
        </div>
        <Link to="/research" className="inline">
          Explore the research <Arrow />
        </Link>
      </section>
    </>
  )
}
