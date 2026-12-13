import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { headMarkup, pages as routes } from './metadata'
import Website from './Website'
export { sitemap } from './metadata'
export const pages = [...Object.keys(routes), '/404']

export function render(html, url) {
  const path = url.split('?')[0].replace(/\/$/, '') || '/'
  const route = Object.hasOwn(routes, path) ? path : '/404'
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
    .replace(/<title>.*?<\/title>/, () => headMarkup(route) + preload)
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
}
