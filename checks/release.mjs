import { strict as assert } from 'node:assert'
import { readFile, readdir, stat } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { pages, origin } from '../src/metadata.js'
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
for (const path of paths.concat('/404')) {
  const html = await readFile('dist/' + (path === '/' ? 'index' : path.slice(1)) + '.html', 'utf8')
  docs.set(path, html)
  assert.doesNotMatch(html, oldPositioning, path + ' outdated mission')
  assert.equal((html.match(/<h1\b/g) || []).length, 1, path + ' heading')
  assert.doesNotMatch(html, /Local prototype|Preview message|—|\bIndia(n)?\b|&mdash;/i)
  if (path === '/404') {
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
