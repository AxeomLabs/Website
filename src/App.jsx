import Mission from './components/Mission'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Label, People, DetailList } from './components/Shared'
import { Enquiry } from './pages/Contact'
import { STACK_STEPS, FEATURED_WORK, CAPABILITIES } from './company'

const photos = [
  {
    file: 'moon-surface',
    title: 'Lunar surface',
    alt: 'Craters along the boundary of light and shadow on the Moon.',
    credit: 'Antonio Moura',
  },
  {
    file: 'planetary-rover-test',
    title: 'Rover test site',
    alt: 'A Mars rover prototype at a NASA test facility on Earth.',
    credit: 'Ramaz Bluashvili',
  },
  {
    file: 'outpost-analog',
    title: 'Mars analog station',
    alt: 'A desert research station in terrain similar to Mars.',
    credit: 'Wine Food Travel',
  },
]

function Gallery() {
  const [index, setIndex] = useState(0)
  const dialog = useRef(null)
  const photo = photos[index]
  const step = (delta) => setIndex((i) => (i + delta + photos.length) % photos.length)
  const controls = (
    <div className="slide-controls">
      <button className="round" aria-label="Previous photo" onClick={() => step(-1)}>
        <Arrow direction="left" size={21} />
      </button>
      <button className="round" aria-label="Next photo" onClick={() => step(1)}>
        <Arrow size={21} />
      </button>
      <span className="counter mono">
        0{index + 1}
        <span className="track">
          <span style={{ transform: 'translateX(' + index * 100 + '%)' }} />
        </span>
        0{photos.length}
      </span>
    </div>
  )

  return (
    <section
      id="lab-status"
      className={'gallery hero ' + photo.file}
      aria-label="Mission photography"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        if (event.key === 'ArrowLeft') step(-1)
      }}
    >
      <div className="hero-photo" aria-hidden="true">
        {photos.map((item, i) => (
          <img
            key={item.file}
            src={'/assets/space/' + item.file + '.jpg'}
            className={item.file + (i === index ? ' current' : '')}
            alt=""
            loading="lazy"
            fetchPriority="low"
          />
        ))}
      </div>
      <div className="wrap hero-inner">
        <div className="gallery-text">
          <Label>The long view</Label>
          <h2>What comes after Earth?</h2>
          <p>
            Our long-term goal is to send robots ahead of crews to build and maintain lunar and Martian
            outposts. Getting there will take testing in extreme conditions, flight qualification and mission
            partners.
          </p>
          <Link to="/research" className="inline">
            Explore our research <Arrow />
          </Link>
        </div>
        <div className="photo-links">
          {photos.map((item) => (
            <a key={item.file} href={'/assets/space/' + item.file + '.jpg'}>
              {item.title} <Arrow direction="diagonal" size={15} />
            </a>
          ))}
        </div>
        <div className="photo-bar">
          {controls}
          <button
            className="caption mono"
            onClick={() => dialog.current.showModal()}
            aria-label={'Enlarge photo of ' + photo.title}
          >
            <span aria-live="polite">{photo.title}</span>
            <svg
              width="19"
              height="19"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6" />
            </svg>
          </button>
        </div>
      </div>
      <dialog ref={dialog} className="viewer" aria-label="Photographs">
        <button className="close" aria-label="Close viewer" onClick={() => dialog.current.close()}>
          ×
        </button>
        <img src={'/assets/space/' + photo.file + '.jpg'} alt={photo.alt} loading="lazy" />
        <div className="viewer-bottom">
          <div aria-live="polite">
            {photo.alt}
            <p>Photograph by {photo.credit} via Pexels</p>
          </div>
          {controls}
        </div>
      </dialog>
    </section>
  )
}

function Capabilities() {
  const [active, setActive] = useState(0)
  return (
    <section id="capabilities" className="wrap band split">
      <div>
        <Label>Capabilities</Label>
        <h2>What the robot needs.</h2>
      </div>
      <div>
        {CAPABILITIES.map((item, i) => (
          <div className="skill" key={item.num}>
            <h3>
              <button
                aria-expanded={i === active}
                aria-controls={'skill-' + i}
                onClick={() => setActive(active === i ? -1 : i)}
              >
                <span className="mono">{item.num}</span>
                <span>{item.title.toLowerCase()}</span>
                <span aria-hidden="true">{i === active ? '−' : '+'}</span>
              </button>
            </h3>
            <div id={'skill-' + i} hidden={i !== active}>
              <p>{item.desc}</p>
              <div className="mono">{item.tags.join(' / ')}</div>
              <Link className="inline" to={item.path}>
                Explore {item.path.slice(1)} <Arrow />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <Mission />
      <section id="selected-work" className="band">
        <div className="wrap">
          <Label>Applications</Label>
          <h2>Three jobs for a remote crew.</h2>
          <div className="projects">
            {FEATURED_WORK.map((item, i) => (
              <Link key={item.id} to={item.path + ['#infrastructure', '#handling', '#roadmap'][i]}>
                <div className="crop">
                  <img
                    src={item.img}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    srcSet={
                      item.img.replace('.jpg', '-480.webp') +
                      ' 480w, ' +
                      item.img.replace('.jpg', '-960.webp') +
                      ' 960w, ' +
                      item.img +
                      ' 1600w'
                    }
                    sizes="(max-width:650px) 88vw, (max-width:890px) 36vw, 29vw"
                  />
                </div>
                <div className="mono">
                  0{i + 1} &nbsp; / &nbsp; {item.status}
                </div>
                <h3>
                  {item.code.toLowerCase()}
                  <Arrow direction="diagonal" size={26} />
                </h3>
                <p>{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="the-stack" className="band muted">
        <div className="wrap split">
          <div>
            <Label>Development roadmap</Label>
            <h2>From lab to field.</h2>
            <p>
              We start with individual mechanisms, bring them together in a prototype, then test how they
              perform in simulated extreme environments.
            </p>
            <Link to="/systems" className="inline">
              Systems engineering <Arrow />
            </Link>
          </div>
          <DetailList items={STACK_STEPS} />
        </div>
      </section>
      <Capabilities />
      <Gallery />
      <section id="founders-brief" className="wrap band">
        <div className="section-title">
          <h2 className="label mono">Founders</h2>
          <Link to="/founders" className="inline">
            Meet the founders <Arrow />
          </Link>
        </div>
        <People />
      </section>
      <Enquiry home />
    </>
  )
}
