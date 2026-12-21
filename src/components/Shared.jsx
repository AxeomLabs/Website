import { brandText } from './brandText'
import Inspect from './Inspect'
import { Link } from 'react-router-dom'
import { FOUNDERS } from '../company'

export function Arrow({ direction = 'right', size = 19 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      aria-hidden="true"
      className={'arrow ' + direction}
    >
      <path d="M3 12h17m-7.5-7.5L20 12l-7.5 7.5" />
    </svg>
  )
}

export function Label({ children }) {
  return <div className="label mono"><span>{brandText(children)}</span></div>
}

export function PageHero({ title, label, photo, children, action, model }) {
  return (
    <section className={'page-hero ' + photo}>
      <div className="page-photo">
        <img src={'/assets/space/' + photo + '.jpg'} alt="" fetchPriority="high" />
      </div>
      <div className="wrap">
        <Label>{label}</Label>
        <h1>{title}</h1>
        <p>{children}</p>
        {model && <Inspect model={model} />}
        {action && (
          <Link className="btn" to="/contact">
            Contact our team <Arrow direction="diagonal" />
          </Link>
        )}
      </div>
    </section>
  )
}

export function People() {
  return (
    <div className="people">
      {FOUNDERS.map((person) => (
        <article key={person.name}>
          <div className="mono">{person.role}</div>
          <h3>{person.name}</h3>
          <p>{person.desc}</p>
          <a
            className="inline"
            href={person.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label={person.name + ' on LinkedIn'}
          >
            LinkedIn <Arrow direction="diagonal" />
          </a>
          {person.portfolio && (
            <a
              className="inline"
              href={person.portfolio}
              target="_blank"
              rel="noreferrer"
              aria-label={person.name + ' portfolio'}
            >
              Portfolio <Arrow direction="diagonal" />
            </a>
          )}
        </article>
      ))}
    </div>
  )
}

export function DetailList({ items }) {
  return (
    <dl className="rows">
      {items.map((item, i) => (
        <div key={item.label}>
          <dt>
            <span className="mono">{item.num || String(i + 1).padStart(2, '0')}</span>
            <span>{item.label}</span>
          </dt>
          <dd>
            {item.desc}
            {item.code && <div className="mono">{item.code}</div>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
