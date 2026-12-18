import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

test('news authoring rejects active or remote media URLs before changing the catalog', async () => {
  const project = resolve('.')
  const temp = await mkdtemp(join(tmpdir(), 'axeom-news-security-'))
  const draftPath = join(temp, 'draft.json')
  const catalogPath = join(project, 'content/news.json')
  const before = await readFile(catalogPath)
  const draft = {
    story: {
      id: 'security-test-story',
      author: 'harinandan',
      date: '2026-12-18',
      category: 'Research update',
      title: 'Security test',
      summary: 'This is a test draft.',
      caption: 'Test caption.',
      video: 'javascript:alert(1)',
      poster: '/news/pnqn-1-flow.jpg',
      sections: [{ paragraphs: ['Test only.'] }],
    },
  }

  try {
    await writeFile(draftPath, JSON.stringify(draft))
    const result = spawnSync(process.execPath, ['scripts/story.mjs', 'prepare', draftPath], {
      cwd: project,
      encoding: 'utf8',
    })

    assert.notEqual(result.status, 0, 'unsafe media URL must be rejected')
    assert.match(result.stderr, /Use a local media asset for the film/)
    assert.deepEqual(await readFile(catalogPath), before, 'rejected drafts do not alter published content')
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
})
