import { PageHero, Label, People } from '../components/Shared'

export default function Founders() {
  return (
    <>
      <PageHero
        label="Founders"
        photo="outpost-analog"
        title={
          <>
            The people
            <br />
            behind it.
          </>
        }
      >
        Harinandan J V and Abhishek A S founded AxeomLabs in 2024. We’re working on the communications
        and computing infrastructure that future missions will need in space.
      </PageHero>
      <section className="wrap band">
        <h2 className="label mono">Leadership</h2>
        <People />
      </section>
      <section className="muted band">
        <div className="wrap split">
          <Label>Our story</Label>
          <div>
            <p className="statement">
              We want people to travel between planets. There’s a lot we need to build before they get there.
            </p>
            <p>
              Think about the first crew on Mars. They’ll need a way to reach home, look up information
              and find out what’s working at their base. That’s why we’re starting with the network.
              We want robots to use it to set up and check equipment before anyone arrives.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
