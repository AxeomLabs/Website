import { brandText } from './components/brandText'
import { authors } from './authors'
import Mission from './components/Mission'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Label } from './components/Shared'
import { Enquiry } from './pages/Contact'
import { news, storyPath, formatNewsDate } from './news'
import { FEATURED_WORK } from './company'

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
          <Label>Human exploration</Label>
          <h2>Beyond a single mission.</h2>
          <p>
            Our long-term goal is to support human travel between planets. That starts with infrastructure
            crews can use on arrival, maintain during their stay and leave in service for the next expedition.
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

function LatestNews() {
  if (!news.length) return null
  return (
    <section className="band home-news" aria-labelledby="latest-news">
      <div className="wrap">
        <div className="news-heading">
          <h2 id="latest-news">Latest news</h2>
          <Link className="inline" to="/news">All news &amp; events <Arrow size={18} /></Link>
        </div>
        <ul>
          {news.slice(0, 3).map(story => (
            <li key={story.id}>
              <Link to={storyPath(story)}>
                <span className="mono">{brandText(story.category)} · <time dateTime={story.date}>{formatNewsDate(story.date)}</time> · {authors[story.author].name}</span>
                <h3>{brandText(story.title)}</h3>
                <Arrow size={20} />
              </Link>
            </li>
          ))}
        </ul>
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
          <Label>Proposed mission systems</Label>
          <h2>From orbit to the surface</h2>
          <div className="projects">
            {FEATURED_WORK.map((item, i) => (
              <Link key={item.path} to={item.path}>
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
                  0{i + 1} &nbsp; / &nbsp; {item.area}
                </div>
                <h3>
                  {item.title}
                  <Arrow direction="diagonal" size={26} />
                </h3>
                <p>{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Gallery />
      <LatestNews />
      <Enquiry home />
    </>
  )
}
