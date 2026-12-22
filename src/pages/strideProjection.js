// The file contains weighted surface samples and the actual solved link transforms.
// Everything is local. The renderer changes the viewpoint, never the underlying motion.
export function projection(buffer, screen) {
  const [count, frames, links] = new Uint32Array(buffer, 0, 3)
  if (count !== 44000 || frames !== 180 || links !== 26 || buffer.byteLength !== 664652) {
    throw Error('Incomplete motion artwork')
  }
  const points = new Int16Array(buffer, 12, count * 3)
  const skin = new Uint8Array(buffer, 12 + count * 6, count * 4)
  const poses = new Float32Array(buffer, 12 + count * 10)
  const { canvas } = screen
  const basis = new Float32Array(links * 8)
  let image
  function draw(frame, angle) {
    const w = canvas.width, h = canvas.height
    if (!w || !h) return false
    if (!image || image.width !== w || image.height !== h) image = screen.createImageData(w, h)
    const pixels = image.data
    pixels.fill(0)
    const size = Math.min(h * .528, w * .68)
    const cosine = Math.cos(angle), sine = Math.sin(angle)
    const spot = Math.min(3,Math.max(1,Math.round(size/320)))
    for (let layer = 3; layer >= 0; layer--) {
      const offset = ((frame + frames - layer * 8) % frames) * links * 12
      const center = w * .56 - size * layer * .146
      for (let i = 0; i < links; i++) {
        for (let c = 0; c < 4; c++) {
          const j = offset + 12*i + c
          const units = c === 3 ? size : size / 16000
          basis[i*8+c] = (poses[j]*cosine + poses[j+4]*sine)*units
          basis[i*8+c+4] = -poses[j+8]*units
        }
      }
      for(let k=0; k<count; k+=layer ? 3 : 1) {
        const x=points[3*k], y=points[3*k+1], z=points[3*k+2]
        const a=skin[k*4]*8, b=skin[k*4+1]*8, f=skin[k*4+2]/255
        const u=Math.round(center +
          (1-f)*(basis[a]*x+basis[a+1]*y+basis[a+2]*z+basis[a+3])+
          f*(basis[b]*x+basis[b+1]*y+basis[b+2]*z+basis[b+3]))
        const v=Math.round(h*.94 +
          (1-f)*(basis[a+4]*x+basis[a+5]*y+basis[a+6]*z+basis[a+7])+
          f*(basis[b+4]*x+basis[b+5]*y+basis[b+6]*z+basis[b+7]))
        if(u<0||u>=w-spot||v<0||v>=h-spot)continue
        const light=skin[k*4+3]
        const brightness=layer ? light*.23/layer : light*(.43+.38*(k%7)/6)
        for(let i=0;i<spot;i++)for(let j=0;j<spot;j++){
          const p=4*((v+i)*w+u+j)
          pixels[p]=layer?139:229
          pixels[p+1]=layer?178:239
          pixels[p+2]=layer?213:248
          pixels[p+3]+=brightness
        }
      }
    }
    screen.putImageData(image,0,0)
    return true
  }
  return draw
}
