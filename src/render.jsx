import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { headMarkup, pages as routes } from './metadata'
import Website from './Website'
import { films } from './films.js'
export { sitemap } from './metadata'
export const pages = [...Object.keys(routes), ...Object.keys(films), '/404']

export function render(html, url) {
  const path = url.split('?')[0].replace(/\/$/, '') || '/'
  const player = Object.hasOwn(films, path)
  const route = player || Object.hasOwn(routes, path) ? path : '/404'
  const head = player
    ? '<title>Video | AXEOMLABS</title><meta name="robots" content="noindex, follow">'
    : headMarkup(route)
  const body = renderToString(
    <StaticRouter location={route}>
      <Website />
    </StaticRouter>,
  )
  const preload =
    route === '/'
      ? '<link rel="preload" fetchpriority="high" as="image" href="/assets/stills/0.webp" media="(min-width:701px), (min-aspect-ratio:23/20)"><link rel="preload" fetchpriority="high" as="image" href="/assets/stills/0-mobile.webp" media="(max-width:700px) and (aspect-ratio < 23/20)">'
      : ''
  return html
    .replace(/<title>.*?<\/title>/, () => head + preload)
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
}
