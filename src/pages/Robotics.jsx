import { Link } from 'react-router-dom'
import { Arrow, DetailList, Label, PageHero } from '../components/Shared'
import { roboticsProjects, roboticsSystems } from '../company'

export default function Robotics() {
  return (
    <>
      <PageHero
        model="arm"
        label="Future robotics"
        photo="planetary-rover-test"
        action
        title={
          <>
            Robots ahead
            <br />
            of the crew.
          </>
        }
      >
        Once the network is in place, we want robots to use it to build and maintain bases on the Moon
        and Mars. A server at each site could coordinate the work between updates from Earth.
      </PageHero>
      <section className="wrap band applications">
        <Label>Work on the surface</Label>
        {roboticsProjects.map((item) => (
          <article key={item.id} className="pair" id={item.id}>
            <div className="crop">
              <img src={item.img} alt={item.alt} loading="lazy" />
            </div>
            <div>
              <div className="mono">{item.tags.join(' / ')}</div>
              <h2>{item.name}</h2>
              <p>{item.desc}</p>
              <Link to="/contact" className="inline">
                Talk to us <Arrow direction="diagonal" />
              </Link>
            </div>
          </article>
        ))}
      </section>
      <section className="muted band">
        <div className="wrap split">
          <div>
            <Label>Sample return</Label>
            <h2>Bringing samples home.</h2>
            <Link className="inline" to="/research">
              Our research <Arrow />
            </Link>
          </div>
          <DetailList items={roboticsSystems} />
        </div>
      </section>
    </>
  )
}
