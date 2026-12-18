import { authors } from '../src/authors.js'
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'

const { positionals, values } = parseArgs({
  allowPositionals: true, options: { author: { type: 'string' }, idea: { type: 'string' } },
})
const [command, input] = positionals
const drafts = resolve('.news-drafts')
const catalog = resolve('content/news.json')
const stories = JSON.parse(await readFile(catalog, 'utf8'))
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const localMedia = /^\/[a-z0-9][a-z0-9/_-]*\.(?:avif|gif|jpe?g|mp4|png|webm|webp)$/iu

function validate(item) {
  assert(Object.hasOwn(authors, item.author), 'Choose harinandan or abhishek as the story author')
  assert(slug.test(item.id), 'Use a lowercase hyphenated ID')
  for (const field of ['title', 'summary', 'category']) assert(item[field]?.trim(), 'Missing ' + field)
  assert(/^\d{4}-\d{2}-\d{2}$/.test(item.date) && new Date(item.date).toISOString().startsWith(item.date), 'Check publication date')
  assert(item.sections?.length && item.sections.every(s => s.paragraphs?.length && s.paragraphs.every(p => p.trim())), 'Complete the article body')
  if (item.href) assert(/^(https:\/\/|\/(?!\/))/.test(item.href) && item.link?.trim(), 'Check source URL and label')
  if (item.video) {
    assert(localMedia.test(item.video), 'Use a local media asset for the film')
    assert(localMedia.test(item.poster), 'Use a local media asset for the poster')
    assert(item.caption, 'Add a film caption')
  }
  if (item.image) {
    assert(localMedia.test(item.image), 'Use a local media asset for the image')
    assert(item.alt && item.caption, 'Add image alt text and a caption')
  }
  if (item.category === 'Event') assert(item.event?.when && item.event?.where, 'Add the confirmed event time and venue')
}

if (command === 'check') {
  assert.equal(new Set(stories.map(s => s.id)).size, stories.length, 'Duplicate article ID')
  stories.forEach(validate)
} else if (command === 'draft' && input?.trim()) {
  const id = input.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  assert(slug.test(id) && !stories.some(s => s.id === id), 'Choose a unique headline or slug')
  await mkdir(drafts, { recursive: true })
  const path = join(drafts, id + '.json')
  const date = new Intl.DateTimeFormat('en-CA',{ timeZone:'Asia/Kolkata', year:'numeric',month:'2-digit',day:'2-digit' }).format(new Date())
  assert(Object.hasOwn(authors, values.author), 'Supply --author harinandan or --author abhishek')
  const item = { id, date, author:values.author, category:'Research update', title:input, summary:'', sections:[{ heading:'', paragraphs:[''] }] }
  await writeFile(path, JSON.stringify({idea:values.idea || '', story:item}, null, 2)+'\n', {flag:'wx'})
  console.log(path)
} else if (command === 'prepare' && input) {
  const { story } = JSON.parse(await readFile(resolve(input), 'utf8'))
  validate(story)
  assert(!stories.some(item => item.id === story.id), 'Already published. Edit the existing entry for corrections.')
  await writeFile(catalog + '.tmp', JSON.stringify([story, ...stories], null, 2)+'\n', { flag:'wx' })
  await rename(catalog + '.tmp', catalog)
  console.log('Ready to review and push: /news/' + story.id)
} else throw Error('Use story:draft -- "Headline" --author harinandan|abhishek --idea "Reporting angle", or story:prepare -- <draft path>')
