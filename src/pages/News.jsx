import { Link } from 'react-router-dom'
import { news, storyPath } from '../news'
import './news.css'

const ordered = [...news].sort((a, b) => b.date.localeCompare(a.date))
const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
function Dateline({ item }) {
  return <div className="dispatch-meta"><span>{item.category}</span><time dateTime={item.date}>{formatter.format(new Date(item.date))}</time></div>
}

function Listing({ item, lead = false }) {
  const picture = item.image || item.poster
  const Heading = lead ? 'h2' : 'h3'
  return <article id={item.id} className={lead ? 'dispatch-lead' : 'dispatch-row'}>
    {lead && picture && <Link to={storyPath(item)} tabIndex={-1} aria-hidden="true"><img src={picture} alt="" /></Link>}
    <div><Dateline item={item} />
      <Heading><Link to={storyPath(item)}>{item.title}</Link></Heading>
      <p>{item.summary}</p>
      {lead && <Link className="dispatch-more" to={storyPath(item)}>Read the story →</Link>}
    </div>
  </article>
}

export default function News() {
  const [lead, ...archive] = ordered
  return <div className="dispatch wrap">
    <h1>News &amp; Events</h1>
    {lead && <Listing item={lead} lead />}
    {archive.length > 0 && <section className="dispatch-archive"><h2>Latest stories</h2>
      <div>{archive.map(item => <Listing key={item.id} item={item} />)}</div></section>}
  </div>
}

export function Story({ item }) {
  const next = ordered.find(other => other.id !== item.id)
  return <article className="dispatch dispatch-story wrap">
    <Link className="dispatch-back" to="/news">← News &amp; Events</Link>
    <div className="dispatch-copy">
      <Dateline item={item} /><h1>{item.title}</h1>
      <p className="dispatch-deck">{item.summary}</p>
      <p className="dispatch-byline">By AxeomLabs</p>
      {item.event && <aside className="dispatch-event"><h2>Event details</h2><p>{item.event.when}</p><p>{item.event.where}</p></aside>}
      {(item.video || item.image) && <figure>
        {item.video ? <video controls playsInline preload="metadata" src={item.video} poster={item.poster} aria-label={item.title} />
          : <img src={item.image} alt={item.alt} />}
        <figcaption>{item.caption}</figcaption>
      </figure>}
      {item.detail && <p>{item.detail}</p>}
      {item.sections.map((section, i) => <section key={i}>
        {section.heading && <h2>{section.heading}</h2>}
        {section.paragraphs.map((text, j) => <p key={j}>{text}</p>)}
      </section>)}
      {item.href && <a className="dispatch-more" href={item.href}>{item.link} ↗</a>}
      {next && <aside className="dispatch-next"><span>More from AxeomLabs</span><Link to={storyPath(next)}>{next.title} →</Link></aside>}
    </div>
  </article>
}
