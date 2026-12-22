import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { imageSize } from 'image-size'

const MiB = 1024 ** 2
const raster = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'ico'])
const videos = new Set(['mp4', 'webm'])

// Preserve the existing public URLs only for the original JPEG bytes.
const legacyJpegs = new Map([
  ['og-image.png', '311eaae96bdb6f46d9db131133766e41e9290acf631f05bf905c834a7d784ea3'],
  ['assets/engine.png', 'b4f98db5af310d1c477a291645aacef59fe2c80d9a28a5b07219558346dd8e3f'],
  ['assets/vault.png', '133d8f881323820c3e86586d8dd57bb044cc9693515b59e3f60bde4ffc1bcee9'],
  ['assets/p1.png', 'b0643bfd1c2d549e6593af04056cb445fb853bc384a21d4f2822eafdc7685952'],
  ['assets/os.png', 'c08fe942774d7707aebdc83bc02690bb9083002055b605ede0d12f04d9813537'],
])

export function checkDimensions(path, { width, height }) {
  // One 4096 x 2048 lunar texture needs 32 MiB at four bytes per pixel.
  assert([width, height].every(n => Number.isSafeInteger(n) && n > 0 && n <= 4096)
    && width * height <= 4096 * 2048, path + ' exceeds the image dimensions budget or has invalid dimensions')
}

export async function checkMedia(root, paths) {
  let count = 0
  for (const path of paths) {
    const ext = extname(path).slice(1).toLowerCase()
    if (!raster.has(ext) && !videos.has(ext) && ext !== 'bin') continue
    const file = join(root, path)
    const { size } = await stat(file)
    if (ext === 'bin') {
      if (path === 'news/stride.bin') {
        const points = await readFile(file)
        assert(size === 664652 && points.readUInt32LE(0) === 44000 && points.readUInt32LE(4) === 180 && points.readUInt32LE(8) === 26, 'Unexpected stride sample layout')
      } else assert(path === 'assets/lunar/lroc-1k.bin' && size === 1024 * 512, path + ' is not the expected lunar texture')
    } else {
      const limit = videos.has(ext) ? 16 : 4
      assert(size > 0 && size <= limit * MiB, path + ' must be nonempty and at most ' + limit + ' MiB')
      if (raster.has(ext)) {
        const bytes = await readFile(file)
        const info = imageSize(bytes)
        const expected = ext === 'jpeg' ? 'jpg' : ext
        if (info.type !== expected) {
          assert(info.type === 'jpg' && legacyJpegs.get(path) === createHash('sha256').update(bytes).digest('hex'),
            path + ' has an unexpected image format')
        }
        checkDimensions(path, info)
        for (const frame of info.images ?? []) checkDimensions(path, frame)
      }
    }
    count++
  }
  return count
}
