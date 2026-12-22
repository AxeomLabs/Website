import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow } from '../components/Shared'
import { brandText } from '../components/brandText'
import { authors } from '../authors'
import { news, storyPath, formatNewsDate } from '../news'
import Locations from './Locations'
import { InlineFilm, ExpandFilm } from '../components/FilmPlayer'
import Stride from './Stride'
import WalkResults from './WalkResults'
import ReachResults from './ReachResults'

const number = (index) => String(index + 1).padStart(2, '0')
const isThonDoe = (item) => item.id === 'introducing-thon-doe'

function Dateline({ item }) {
  return (
    <div className="dispatch-meta">
      <time dateTime={item.date}>{formatNewsDate(item.date)}</time>
      <span>{brandText(item.category)}</span>
    </div>
  )
}

function CopyLink() {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 3000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setFeedback('Link copied')
    } catch {
      setFeedback('Copy the address from your browser')
    }
  }
  return (
    <button type="button" className="dispatch-copy-link" onClick={copy} aria-live="polite">
      {feedback || 'Copy link'}
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      >
        <path d="M10 13.8a4.5 4.5 0 0 0 6.4 0l4-4a4.5 4.5 0 0 0-6.4-6.4l-2 2M14 10.2a4.5 4.5 0 0 0-6.4 0l-4 4A4.5 4.5 0 0 0 10 20.6l2-2" />
      </svg>
    </button>
  )
}

const walk = item => item.id === 'how-thon-doe-walks'

function Opening({ item, listing = false }) {
  if (walk(item)) return <div className="dispatch-opening motion-opening">
    <div className="dispatch-tools wrap">
      {listing ? <><h1>News &amp; Events</h1><a href="#archive">All stories <Arrow direction="down" size={16}/></a></>
        : <><Link to="/news"><Arrow direction="left" size={17}/> News &amp; Events</Link><CopyLink/></>}
    </div>
    <div className="feature-layout wrap">
      <div className="feature-type">
        <Dateline item={item}/>
        {listing ? <h2><Link to={storyPath(item)}>{item.title.replace("Thon Doe","Thon\u00a0Doe")}</Link></h2> : <h1>{item.title.replace("Thon Doe","Thon\u00a0Doe")}</h1>}
        <p>{item.summary}</p>
        {listing ? <Link className="dispatch-action" to={storyPath(item)}>Read the story <Arrow/></Link> :
          <a className="dispatch-action" href="#behavior">See the tests <Arrow direction="down"/></a>}
        {!listing && <a className="frame-link" href="#locations">View the stills <Arrow size={15} direction="down"/></a>}
      </div>
      <Stride article={!listing}/>
    </div>
  </div>
  const Title = listing ? 'h2' : 'h1'
  const lunar = isThonDoe(item) && item.image
  const author = authors[item.author]
  const results = isThonDoe(item) && item.sections.some((s) => s.figure === 'reach')
  const link = listing ? storyPath(item) : results ? '#behavior' : item.video ? '#film' : '#article'
  const action = listing
    ? 'Read the story'
    : results
      ? 'See simulation results'
      : item.video
        ? 'Watch the film'
        : 'Read the story'
  return (
    <div className={'dispatch-opening' + (lunar ? ' lunar-opening' : '')}>
      {lunar && <img className="lunar-field" src={item.image} alt={item.alt} fetchPriority="high" />}
      <div className="dispatch-tools wrap">
        {listing ? (
          <>
            <h1>News &amp; Events</h1>
            {news.length > 1 && (
              <a href="#archive">
                All stories <Arrow direction="down" size={16} />
              </a>
            )}
          </>
        ) : (
          <>
            <Link to="/news">
              <Arrow direction="left" size={17} /> News &amp; Events
            </Link>
            <CopyLink key={item.id} />
          </>
        )}
      </div>
      <div className="dispatch-title wrap">
        <Dateline item={item} />
        <Title>{listing ? <Link to={link}>{brandText(item.title)}</Link> : brandText(item.title)}</Title>
        <p className="dispatch-deck">{brandText(item.summary)}</p>
        {listing && <div className="dispatch-author">{author.name}</div>}
        {listing ? (
          <Link className="dispatch-action" to={link}>
            {action}
            <Arrow />
          </Link>
        ) : (
          <a className="dispatch-action" href={link}>
            {action}
            <Arrow direction="down" />
          </a>
        )}
      </div>
      {lunar && <div className="lunar-caption wrap">{brandText(item.caption)}</div>}
    </div>
  )
}

function Archive({ stories }) {
  const [category, setCategory] = useState('')
  const categories = [...new Set(stories.map((item) => item.category))]
  const visible = stories.filter((item) => !category || item.category === category)
  return (
    <section className="dispatch-archive wrap" id="archive">
      <div className="archive-heading">
        <h2>All stories</h2>
        {categories.length > 1 && (
          <div className="dispatch-filter">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <Arrow direction="down" size={16} />
          </div>
        )}
      </div>
      <div aria-live="polite">
        {visible.map((item) => (
          <article className="dispatch-row" id={item.id} key={item.id}>
            <Link to={storyPath(item)}>
              <div className="dispatch-thumb"><img loading="lazy" fetchPriority="low" decoding="async" src={walk(item) ? '/news/walk-thumb.webp' : item.poster || item.image || (item.id.startsWith('pnqn') ? '/news/pnqn-1-flow.jpg' : '/assets/stills/0.webp')} alt="" /></div>
              <div>
                <Dateline item={item} />
                <h3>{brandText(item.title)}</h3>
                <p>{brandText(item.summary)}</p>
                <div className="dispatch-author">{authors[item.author].name}</div>
              </div>
              <Arrow direction="diagonal" size={27} />
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function News() {
  if (!news.length)
    return (
      <div className="dispatch wrap">
        <h1>News &amp; Events</h1>
      </div>
    )
  return (
    <div className="dispatch">
      <Opening item={news[0]} listing />
      {news.length > 1 && <Archive stories={news} />}
    </div>
  )
}

function Contents({ chapters }) {
  const [current, setCurrent] = useState(chapters[0].id)
  useEffect(() => {
    const targets = chapters.map((section) => document.getElementById(section.id))
    function track() {
      const top = Math.min(225, window.innerHeight * 0.32)
      const visible = targets.filter((target) => target && target.getBoundingClientRect().top <= top)
      setCurrent((visible.at(-1) || targets[0]).id)
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [chapters])
  return (
    <nav className="dispatch-contents" aria-label="In this story">
      {chapters.map(({ id, name }, i) => (
        <a href={'#' + id} key={id} aria-current={current === id ? 'location' : undefined}>
          <span>{number(i)}</span>
          {name}
        </a>
      ))}
    </nav>
  )
}

function StoryMedia({ item }) {
  if (isThonDoe(item) || !(item.video || item.image)) return null
  return (
    <figure className="dispatch-media wrap" id="film">
      {item.video ? (
        <InlineFilm
          preload="none"
          width={walk(item) ? 1920 : undefined}
          height={walk(item) ? 1080 : undefined}
          src={item.video}
          poster={item.poster}
          aria-label={item.title}
        />
      ) : (
        <img src={item.image} alt={item.alt} />
      )}
      {item.video && <ExpandFilm to={'/watch-story-'+item.id} />}
      <figcaption>{brandText(item.caption)}</figcaption>
    </figure>
  )
}

function chaptersFor(item) {
  const chapters = [{ id: 'introduction', name: 'Introduction' }]
  const used = new Set(['top', 'main', 'film', 'nav', 'article', 'behavior', 'introduction'])
  for (const [i, section] of item.sections.entries()) {
    if (!section.heading) {
      chapters.at(-1).paragraphs = [...(chapters.at(-1).paragraphs || []), ...section.paragraphs]
      continue
    }
    const slug =
      section.heading
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'section-' + (i + 1)
    let id = slug
    for (let suffix = 2; used.has(id); suffix++) id = slug + '-' + suffix
    used.add(id)
    chapters.push({ ...section, name: section.heading, id })
    if (walk(item) && section.figure === 'steps') {
      chapters.push({ id: 'behavior', name: 'Push tests', steps: true })
    }
    if (isThonDoe(item) && section.figure === 'reach') {
      chapters.push({ id: 'behavior', name: 'Simulation results', results: true })
    }
  }
  if (!item.detail && !chapters[0].paragraphs?.length && chapters.length > 1) chapters.shift()
  return chapters
}

export function Story({ item }) {
  const chapters = chaptersFor(item)
  const author = authors[item.author]
  const next = news[(news.indexOf(item) + 1) % news.length]
  return (
    <article className="dispatch dispatch-story">
      <Opening item={item} />
      <StoryMedia item={item} />
      <div className="dispatch-reading wrap">
        {chapters.length > 1 && <Contents key={item.id} chapters={chapters} />}
        <div className="dispatch-copy" id="article">
          <div className="dispatch-byline">
            By <Link to="/founders">{author.name}</Link>, {author.role} of {brandText('AxeomLabs')}
          </div>
          {item.event && (
            <aside className="dispatch-event">
              <h2>Event details</h2>
              <p>{brandText(item.event.when)}</p>
              <p>{brandText(item.event.where)}</p>
            </aside>
          )}
          {chapters.map((chapter, i) => (
            <section
              key={chapter.id}
              id={chapter.id}
              className={chapter.results || chapter.steps ? 'dispatch-results' : undefined}
            >
              {chapter.heading && <h2>{brandText(chapter.heading)}</h2>}
              {!i && item.detail && <p>{brandText(item.detail)}</p>}
              {chapter.paragraphs?.map((text, j) => (
                <p key={j}>{brandText(text)}</p>
              ))}
              {chapter.results && <ReachResults />}
              {chapter.steps && <WalkResults />}
              {walk(item) && chapter.id === 'starting-with-a-human-step' && <div className="study-links">
                <a href="https://mocap.cs.cmu.edu/">CMU motion capture <Arrow size={15} direction="diagonal" /></a>
                <a href="https://doi.org/10.6084/m9.figshare.5722711.v6">Walking dataset <Arrow size={15} direction="diagonal" /></a>
              </div>}
            </section>
          ))}
          {item.href && (
            <a className="dispatch-action" href={item.href}>
              {brandText(item.link)} <Arrow direction="diagonal" />
            </a>
          )}
        </div>
      </div>
      {walk(item) && <Locations />}
      {next && next !== item && (
        <aside className="dispatch-next wrap">
          <div>Next story</div>
          <Link to={storyPath(next)}>
            {brandText(next.title)}
            <Arrow size={38} />
          </Link>
        </aside>
      )}
    </article>
  )
}
