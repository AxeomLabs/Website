// Render the same sampled motion for visitors without a working canvas.
// One gait cycle spans 60 samples at 50 Hz. The CSS player uses 24 frames.
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { projection } from '../src/pages/strideProjection.js'

const bytes = readFileSync('public/news/stride.bin')
const width = 384, height = 480, columns = 6, rows = 4
const sheet = Buffer.alloc(width * height * columns * rows * 3)
const draw = projection(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), {
  canvas: { width, height },
  createImageData: (w,h) => ({ width:w, height:h, data:new Uint8ClampedArray(w*h*4) }),
  putImageData({data}, x, y) {
    const col = frame % columns, row = Math.floor(frame / columns)
    for (let i = 0; i < width * height; i++) {
      const at = ((row * height + Math.floor(i / width) + y) * width * columns + col * width + i % width + x) * 3
      for (let c=0;c<3;c++) sheet[at+c] = Math.round(data[i*4+c]*data[i*4+3]/255)
    }
  },
})
let frame = 0
for (; frame < columns * rows; frame++) draw(7 + Math.round(frame * 60 / (columns * rows)), .52)
const input = Buffer.concat([Buffer.from('P6\n'+width*columns+' '+height*rows+'\n255\n'), sheet])
for (const [file,args] of [
  ['walk-pose.webp',['-crop','0','0',String(width),String(height),'-q','68']],
  ['walk-cycle.webp',['-resize','1536','1280','-q','48']],
]) {
  execFileSync('cwebp',['-quiet',...args,'-m','6','-o','public/news/'+file,'--','-'], {input})
}

// Archive cards only need a small rendition of the full gallery photograph.
execFileSync('cwebp', ['-quiet', '-resize', '832', '0', '-q', '78', 'public/news/Portrait.jpg',
  '-o', 'public/news/walk-thumb.webp'])
