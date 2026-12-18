import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, writeFile, truncate, rm, copyFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkDimensions, checkMedia } from './media.mjs'

test('accept lunar resolution and bound each axis and pixel count', () => {
  checkDimensions('moon', { width: 4096, height: 2048 })
  for (const [width, height] of [[4097, 1], [4096, 2049], [0, 100], [1, 4097]]) {
    assert.throws(() => checkDimensions('photo', { width, height }), /dimensions budget/)
  }
})

test('inspect local files and reject oversized media before parsing', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'axeom-media-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await copyFile('public/favicon.png', join(dir, 'test.png'))
  assert.equal(await checkMedia(dir, ['test.png']), 1)
  await copyFile('public/favicon.png', join(dir, 'test.jpg'))
  await assert.rejects(checkMedia(dir, ['test.jpg']), /unexpected image format/)
  for (const [file, limit] of [['test.PNG', 4], ['test.webm', 16]]) {
    await writeFile(join(dir, file), '')
    await truncate(join(dir, file), limit * 1024 ** 2 + 1)
    await assert.rejects(checkMedia(dir, [file]), /must be nonempty/)
  }
  await writeFile(join(dir, 'unknown.bin'), 'data')
  await assert.rejects(checkMedia(dir, ['unknown.bin']), /lunar texture/)
})
