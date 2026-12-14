import { Link } from 'react-router-dom'
import { PageHero, Label, DetailList, Arrow } from '../components/Shared'
import { relayDesign, surveySteps } from '../company'

export default function Systems() {
  return (
    <>
      <PageHero
        model="moon"
        title="Mission systems"
        label="Communications and computing"
        photo="outpost-analog"
      >
        Our proposed network links orbital relays to data centers on the Moon and Mars. Missions could
        share a link to Earth while processing observations and scheduling work locally.
      </PageHero>
      <section className="muted band" id="relays">
        <div className="wrap split">
          <div>
            <Label>Communications</Label>
            <h2>Orbital relays</h2>
          </div>
          <DetailList items={relayDesign} />
        </div>
      </section>
      <section className="wrap band pair" id="data-centers">
        <div>
          <Label>Local computing</Label>
          <h2>Surface data centers</h2>
          <p>
            A surface server could send previews of survey images to Earth. Scientists could then
            request only the images they need at full resolution, reducing the amount of data sent.
          </p>
          <p>
            Crews could also access local copies of maps, technical manuals and web resources such as
            Wikipedia. The server would download updates during contact with Earth. Requests for
            material stored only on Earth would still require a round trip.
          </p>
        </div>
        <div className="crop">
          <img
            src="/assets/space/robot-control-board.jpg"
            alt="Processor and components on a circuit board"
            loading="lazy"
          />
        </div>
      </section>
      <section className="muted band" id="roadmap">
        <div className="wrap">
          <Label>Mission scheduling</Label>
          <h2>A surface survey on Mars</h2>
          <p>
            In this example, the team on Earth approves a survey of a crater. A server on Mars adjusts
            the timing to local conditions while the rover works through the plan.
          </p>
          <div className="phases">
            <div className="mono">
              <span>Phase</span>
              <span>Responsibility</span>
              <span>Operation</span>
            </div>
            {surveySteps.map((step) => (
              <div key={step.phase}>
                <h3>{step.phase}</h3>
                <p>{step.owner}</p>
                <p>{step.detail}</p>
              </div>
            ))}
          </div>
          <Link to="/research" className="inline">
            Explore our research <Arrow />
          </Link>
        </div>
      </section>
    </>
  )
}
