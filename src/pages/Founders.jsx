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
        Harinandan J V and Abhishek A S founded AxeomLabs in 2024 to build robots for hazardous work on Earth
        and future missions to the Moon and Mars.
      </PageHero>
      <section className="wrap band">
        <h2 className="label mono">Leadership</h2>
        <People />
      </section>
      <section className="muted band">
        <div className="wrap split">
          <Label>Our story</Label>
          <div>
            <blockquote className="statement">
              “We want robots to prepare the places where people will one day live, work, and do research.”
            </blockquote>
            <p>
              At AxeomLabs, we’re starting with infrastructure maintenance, material handling and autonomous
              construction in remote environments on Earth. Our long-term mission is to help prepare and
              maintain outposts for lunar and Martian exploration.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
