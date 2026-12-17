import { news } from '../news'
import { Arrow } from '../components/Shared'
import './news.css'

function DateLine({ item }) {
  const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(item.date))
  return <p className="news-date mono"><time dateTime={item.date}>{date}</time> · {item.category}</p>
}

export default function News() {
  const ordered = [...news].sort((a, b) => b.date.localeCompare(a.date))
  const film = ordered.find(item => item.video)
  return <div className="newsroom wrap">
    <h1>News &amp; Events</h1>
    <article className="news-feature" id={film.id}>
      <div>
        <DateLine item={film} />
        <h2>{film.title}</h2>
        <p>{film.summary}</p>
        <p>{film.detail}</p>
      </div>
      <video controls playsInline preload="none" poster={film.poster} aria-label={film.title} src={film.video} />
    </article>
    <h2 className="news-section">From the lab</h2>
    {ordered.filter(item => item !== film).map(item => <article className="news-entry" id={item.id} key={item.id}>
      <DateLine item={item} />
      <div><h3>{item.title}</h3><p>{item.summary}</p>
        {item.video && <video controls playsInline preload="none" poster={item.poster} src={item.video} aria-label={item.title} />}
        {item.href && <a className="inline" href={item.href}>{item.link} <Arrow size={16} /></a>}
      </div>
    </article>)}
  </div>
}
