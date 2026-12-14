import { Link } from 'react-router-dom'
import { Arrow, DetailList, Label, PageHero } from '../components/Shared'
import { roboticsProjects, sampleReturn } from '../company'

export default function Robotics() {
  return (
    <>
      <PageHero
        model="arm"
        label="Future applications"
        photo="planetary-rover-test"
        action
        title="Planetary robotics"
      >
        Our long-term plan is to use local computing and communications to coordinate robots that
        build and maintain infrastructure on the Moon and Mars.
      </PageHero>
      <section className="wrap band applications">
        <Label>Surface operations</Label>
        {roboticsProjects.map((item) => (
          <article key={item.id} className="pair" id={item.id}>
            <div className="crop">
              <img src={item.img} alt={item.alt} loading="lazy" />
            </div>
            <div>
              <div className="mono">{item.area}</div>
              <h2>{item.name}</h2>
              <p>{item.desc}</p>
            </div>
          </article>
        ))}
      </section>
      <section className="muted band">
        <div className="wrap split">
          <div>
            <Label>Mission concept</Label>
            <h2>Sample return</h2>
            <p>
              A shared inventory could help one mission retrieve samples that an earlier expedition
              collected for return to Earth.
            </p>
            <Link className="inline" to="/research">
              Explore our research <Arrow />
            </Link>
          </div>
          <DetailList items={sampleReturn} />
        </div>
      </section>
    </>
  )
}
