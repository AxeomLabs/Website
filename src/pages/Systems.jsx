import { Link } from 'react-router-dom'
import { PageHero, Label, DetailList, Arrow } from '../components/Shared'
import { domains, engineeringPhases } from '../company'

export default function Systems() {
  return (
    <>
      <PageHero
        model="moon"
        title="A network for space."
        label="Communications and computing"
        photo="outpost-analog"
      >
        A signal from Earth takes minutes to reach Mars. We’re designing a network of relays and local
        data centers so crews and robots can keep working while messages travel between planets.
      </PageHero>
      <section className="wrap band pair" id="data-centers">
        <div>
          <Label>Internet access</Label>
          <h2>Wikipedia on Mars.</h2>
          <p>
            Imagine finding a rock on Mars and looking it up on Wikipedia. If a nearby server had a copy
            of the article, you could read it right away. The server would download updates whenever it
            could reach Earth.
          </p>
          <p>
            We want crews to use the same websites they use at home. If a page isn’t stored locally,
            the request still has to reach Earth and the page has to come back.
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
      <section className="muted band" id="relays">
        <div className="wrap split">
          <div>
            <Label>Network design</Label>
            <h2>How it would work.</h2>
          </div>
          <DetailList items={domains} />
        </div>
      </section>
      <section className="wrap band" id="roadmap">
        <Label>Mission example</Label>
        <h2>A rover’s day on Mars.</h2>
        <p>
          While a rover photographs the rim of a crater, the team on Earth sends the next batch of tasks.
          A server on Mars could sort them by priority and have the next job ready when the rover finishes.
        </p>
        <div className="phases">
          <div className="mono">
            <span>Step</span>
            <span>Who’s involved</span>
            <span>What happens</span>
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
