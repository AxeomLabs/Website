import { brandText } from '../components/brandText'
import { PageHero, Label, People } from '../components/Shared'

export default function Founders() {
  return (
    <>
      <PageHero label="AxeomLabs" photo="outpost-analog" title="Founders">
        Harinandan J V and Abhishek A S founded {brandText('AxeomLabs')} in 2024. The company focuses on
        communications and computing infrastructure for lunar and Martian missions.
      </PageHero>
      <section className="wrap band">
        <h2 className="label mono">Leadership</h2>
        <People />
      </section>
      <section className="muted band">
        <div className="wrap split">
          <Label>Our purpose</Label>
          <div>
            <p className="statement">
              The infrastructure we design for one mission should serve the next.
            </p>
            <p>
              A relay can serve successive landers. A data center can retain years of observations
              for a crew that has yet to launch. We see this continuity as essential to human travel
              between planets and, ultimately, between stars.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
