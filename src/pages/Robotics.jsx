import { Link } from 'react-router-dom'
import { Arrow, DetailList, Label, PageHero } from '../components/Shared'
import { FEATURED_WORK, roboticsSystems } from '../company'

export default function Robotics() {
  return (
    <>
      <PageHero
        model="arm"
        label="Robotics"
        photo="planetary-rover-test"
        action
        title={
          <>
            Robotics for
            <br />
            extreme places.
          </>
        }
      >
        We develop robots for harsh and remote environments. Our work starts on Earth, with a long-term focus
        on lunar and Martian outposts.
      </PageHero>
      <section className="wrap band applications">
        <Label>Applied robotics</Label>
        {FEATURED_WORK.slice(0, 2).map((item, i) => (
          <article key={item.id} className="pair" id={i ? 'handling' : 'infrastructure'}>
            <div className="crop">
              <img src={item.img} alt={item.alt} loading="lazy" />
            </div>
            <div>
              <div className="mono">{item.tags.join(' / ')}</div>
              <h2>{item.name}</h2>
              <p>{item.desc}</p>
              <Link to="/contact" className="inline">
                Enquire <Arrow direction="diagonal" />
              </Link>
            </div>
          </article>
        ))}
      </section>
      <section className="muted band">
        <div className="wrap split">
          <div>
            <Label>Mission</Label>
            <h2>Where we’re headed.</h2>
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
