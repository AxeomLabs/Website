import { strict as assert } from 'node:assert'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'
import { checkMedia } from './media.mjs'
import { films } from '../src/films.js'
import { pages, origin } from '../src/metadata.js'
if (process.env.VITE_CONTACT_PROVIDER === 'worker') {
  assert(process.env.VITE_TURNSTILE_SITE_KEY?.trim(), 'Production contact form requires VITE_TURNSTILE_SITE_KEY')
}

const titles = new Set(),
  descriptions = new Set()
const paths = Object.keys(pages)
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
assert.deepEqual(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]),
  paths.map((path) => origin + path),
)
assert.match(
  await readFile('dist/robots.txt', 'utf8'),
  /Allow: \/\s+Sitemap: https:\/\/www\.axeomlabs\.in\/sitemap\.xml/,
)
const vercel = JSON.parse(await readFile('vercel.json', 'utf8'))
const siteHeaders = vercel.headers.find(({ source }) => source === '/(.*)').headers
const contentSecurityPolicy = siteHeaders.find(({ key }) => key === 'Content-Security-Policy').value
const permissionsPolicy = siteHeaders.find(({ key }) => key === 'Permissions-Policy').value
assert.match(contentSecurityPolicy, /frame-ancestors 'none'/)
assert.match(contentSecurityPolicy, /base-uri 'none'/)
assert.doesNotMatch(contentSecurityPolicy, /style-src[^;]*unsafe-inline/)
assert.match(contentSecurityPolicy, /connect-src [^;]*https:\/\/api\.web3forms\.com/)
assert.match(permissionsPolicy, /autoplay=\(self\)/)
assert.match(permissionsPolicy, /camera=\(\)/)
assert.match(permissionsPolicy, /geolocation=\(\)/)
assert.match(permissionsPolicy, /accelerometer=\(\)/)
assert.match(permissionsPolicy, /usb=\(\)/)
const securityTxt = await readFile('dist/.well-known/security.txt', 'utf8')
assert.match(securityTxt, /^Contact: https:\/\/www\.axeomlabs\.in\/contact$/m)
assert.match(securityTxt, /^Canonical: https:\/\/www\.axeomlabs\.in\/.well-known\/security\.txt$/m)
assert.match(securityTxt, /^Preferred-Languages: en$/m)
async function builtFiles(directory = 'dist') {
  const paths = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    const relativePath = relative('dist', path).split(sep).join('/')
    if (entry.isDirectory()) {
      if (['.git', 'node_modules', '.ssh', '.aws'].includes(entry.name)) paths.push(relativePath + '/')
      else paths.push(...(await builtFiles(path)))
    } else {
      paths.push(relativePath)
    }
  }
  return paths
}
const outputPaths = await builtFiles()
const forbiddenOutputPaths = outputPaths.filter((path) => {
  const name = path.replace(/\/$/u, '').split('/').at(-1)
  return (
    /^\.env(?:\..*)?$/iu.test(name) ||
    name === '.git' ||
    name === '.DS_Store' ||
    name === 'node_modules' ||
    ['.npmrc', '.yarnrc', '.pypirc', '.netrc', '.ssh', '.aws'].includes(name) ||
    /^package(?:-lock)?\.json$/iu.test(name) ||
    /^wrangler\.jsonc$/iu.test(name) ||
    /^\.#.+$/u.test(name) ||
    /^core(?:\.\d+)?$/iu.test(name) ||
    /(?:~|\.(?:map|bak|backup|old|orig|log|zip|tar|tgz|gz|swp|swo|tmp|temp|save|pem|key|p12|pfx|jks|sqlite|db|sql))$/iu.test(name)
  )
})
assert.deepEqual(forbiddenOutputPaths, [], 'Published output contains source maps, repository data, environment files, or backups')
console.log(await checkMedia('dist', outputPaths), 'media files checked')
for (const path of outputPaths.filter((path) => /\.(?:js|css)$/iu.test(path))) {
  const asset = await readFile(join('dist', path), 'utf8')
  assert.doesNotMatch(asset, /(?:\/\*[#@]|\/\/[#@])\s*sourceMappingURL=/u, path + ' exposes a source map reference')
}
const securityExpiry = [...securityTxt.matchAll(/^Expires: (.+)$/gm)]
assert.equal(securityExpiry.length, 1, 'security.txt has exactly one expiry')
assert(Date.parse(securityExpiry[0][1]) > Date.now(), 'security.txt expiry is in the future')
assert(Date.parse(securityExpiry[0][1]) < Date.now() + 366 * 24 * 60 * 60 * 1000, 'security.txt expiry is within a year')
const docs = new Map()
const abhishekLinkedIn = 'https://www.linkedin.com/in/abhishekas7/'
const companySummary = await readFile('dist/llms.txt', 'utf8')
assert(companySummary.split('\n').some((line) => line.includes('Abhishek A S,') && line.includes(abhishekLinkedIn)))
const oldPositioning = /hazardous|remote industrial|extreme environments|space robotics (?:&(?:amp;)?|and) autonomy/i
for (const file of ['llms.txt', 'site.webmanifest']) {
  const summary = await readFile('dist/' + file, 'utf8')
  assert.doesNotMatch(summary, oldPositioning)
  assert.match(summary, /relays/i)
  assert.match(summary, /data centers/i)
}
for (const path of paths.concat(Object.keys(films), '/404')) {
  const html = await readFile('dist/' + (path === '/' ? 'index' : path.slice(1)) + '.html', 'utf8')
  docs.set(path, html)
  assert.doesNotMatch(html, oldPositioning, path + ' outdated mission')
  assert.equal((html.match(/<h1\b/g) || []).length, 1, path + ' heading')
  assert.doesNotMatch(html, /Local prototype|Preview message|—|\bIndia(n)?\b|&mdash;/i)
  if (path === '/404' || Object.hasOwn(films, path)) {
    assert.match(html, /content="noindex, follow"/)
    assert(!html.includes('rel="canonical"'))
    continue
  }
  const url = origin + path
  assert(html.includes('rel="canonical" href="' + url + '"'))
  assert(html.includes('property="og:url" content="' + url + '"'))
  assert(!html.includes('noindex'))
  const graph = JSON.parse(html.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph']
  assert(graph.some((item) => item.url === url && item['@id'] === url + '#page'))
  const lab = graph.find((item) => item['@id'] === origin + '/#organization')
  const founder = lab.founder.find((person) => person.name === 'Harinandan J V')
  assert.equal(founder['@id'], 'https://www.harinandan.in/#person')
  assert.equal(founder.worksFor['@id'], lab['@id'])
  const cto = lab.founder.find((person) => person.name === 'Abhishek A S')
  assert.deepEqual(cto.sameAs, [abhishekLinkedIn])
  if (path === '/founders') {
    assert(html.includes('href="' + founder.url + '"'))
    assert(html.includes('href="' + abhishekLinkedIn + '"'))
  }
  const title = html.match(/<title[^>]*>(.+?)<\/title>/)[1],
    desc = html.match(/name="description" content="(.+?)"/)[1]
  titles.add(title)
  descriptions.add(desc)
}
assert.equal(titles.size, paths.length)
assert.equal(descriptions.size, paths.length)
assert.match(docs.get('/'), /orbital relays and local data centers/i)
assert.doesNotMatch(docs.get('/'), /Wikipedia|A server on Mars\.|Fixing a loose cable|The next job is ready/i)
assert.match(docs.get('/systems'), /Wikipedia/)
assert.match(docs.get('/systems'), /surface survey on Mars/i)
assert.match(docs.get('/robotics'), /sample return/i)
for (const [path, html] of docs) {
  for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]*|#[^"]*)"/g)) {
    const [route, anchor] = url.split('#')
    if (route && !route.includes('.')) assert(docs.has(route), path + ' -> ' + url)
    if (anchor) assert(docs.get(route || path)?.includes('id="' + anchor + '"'), path + ' -> ' + url)
    if (route.includes('.')) assert((await stat('dist' + route)).size > 0)
  }
}
const scripts = (await readdir('dist/assets')).filter((name) => name.endsWith('.js'))
assert.equal(scripts.length, 1)
const bytes = gzipSync(await readFile('dist/assets/' + scripts[0])).length
assert(bytes < 300 * 1024, 'Application entry exceeds the 300 KiB compressed budget')
console.log(
  paths.length +
    ' HTML pages, 404, metadata, structured data, sitemap, internal links, local assets and JS budget passed. JS gzip ' +
    Math.round(bytes / 1024) +
    ' KiB.',
)
