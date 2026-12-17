import { brandText } from '../components/brandText'
import { authors } from '../authors'
import { Link } from 'react-router-dom'
import { news, storyPath, formatNewsDate } from '../news'
import './news.css'

function Dateline({ item, showAuthor = true }) {
  return <div className="dispatch-meta"><span>{brandText(item.category)}</span><time dateTime={item.date}>{formatNewsDate(item.date)}</time>{showAuthor && <span>{authors[item.author].name}</span>}</div>
}

function Listing({ item, lead = false }) {
  const picture = item.image || item.poster
  const Heading = lead ? 'h2' : 'h3'
  return <article id={item.id} className={lead ? 'dispatch-lead' : 'dispatch-row'}>
    {lead && picture && <Link to={storyPath(item)} tabIndex={-1} aria-hidden="true"><img src={picture} alt="" /></Link>}
    <div><Dateline item={item} />
      <Heading><Link to={storyPath(item)}>{brandText(item.title)}</Link></Heading>
      <p>{brandText(item.summary)}</p>
      {lead && <Link className="dispatch-more" to={storyPath(item)}>Read the story →</Link>}
    </div>
  </article>
}

export default function News() {
  const [lead, ...archive] = news
  return <div className="dispatch wrap">
    <h1>News &amp; Events</h1>
    {lead && <Listing item={lead} lead />}
    {archive.length > 0 && <section className="dispatch-archive"><h2>Latest stories</h2>
      <div>{archive.map(item => <Listing key={item.id} item={item} />)}</div></section>}
  </div>
}

export function Story({ item }) {
  const next = news.find(other => other.id !== item.id)
  return <article className="dispatch dispatch-story wrap">
    <Link className="dispatch-back" to="/news">← News &amp; Events</Link>
    <div className="dispatch-copy">
      <Dateline item={item} showAuthor={false} /><h1>{brandText(item.title)}</h1>
      <p className="dispatch-deck">{brandText(item.summary)}</p>
      <p className="dispatch-byline">By {authors[item.author].name}, {authors[item.author].role} of {brandText('AxeomLabs')}</p>
      {item.event && <aside className="dispatch-event"><h2>Event details</h2><p>{brandText(item.event.when)}</p><p>{brandText(item.event.where)}</p></aside>}
      {(item.video || item.image) && <figure>
        {item.video ? <video controls playsInline preload="metadata" src={item.video} poster={item.poster} aria-label={item.title} />
          : <img src={item.image} alt={item.alt} />}
        <figcaption>{brandText(item.caption)}</figcaption>
      </figure>}
      {item.detail && <p>{brandText(item.detail)}</p>}
      {item.sections.map((section, i) => <section key={i}>
        {section.heading && <h2>{brandText(section.heading)}</h2>}
        {section.paragraphs.map((text, j) => <p key={j}>{brandText(text)}</p>)}
      </section>)}
      {item.href && <a className="dispatch-more" href={item.href}>{brandText(item.link)} ↗</a>}
      {next && <aside className="dispatch-next"><span>More from {brandText('AxeomLabs')}</span><Link to={storyPath(next)}>{brandText(next.title)} →</Link></aside>}
    </div>
  </article>
}
