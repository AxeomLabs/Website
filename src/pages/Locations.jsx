import { useState } from 'react'
import { Arrow } from '../components/Shared'

const scenes = [
  ['Portrait', 'Studio portrait', 'Strip lights reflected in the visor above the neck seals.', 'The TD055 suit under studio lights.'],
  ['Studio', 'Full length', 'The complete suit against a seamless graphite backdrop.', 'The TD055 suit under studio lights.'],
  ['Drift', 'Morning light', 'A side view of Thon Doe in mid-stride on rippled sand.', 'A P02 walking pose on a modeled sand surface.'],
  ['Crossing', 'Crossing', 'Long shadows and a trail of boot prints seen from above.', 'A P02 walking pose on a modeled sand surface.'],
  ['Orbit', 'Above Earth', 'Thon Doe floating above a diagonal band of clouds.', 'Posed P02 model. Earth photograph by NASA, ISS007-E-16249.'],
  ['Transit', 'Moonrise', 'Thon Doe reaching out with the Moon to one side above Earth.', 'Posed P02 model. Earth and Moon photograph by NASA, ISS067-E-70919.'],
]

export default function Locations() {
  const [index, setIndex] = useState(0)
  const [file,title,alt,description] = scenes[index]
  const advance = delta => setIndex(i=>(i+delta+scenes.length)%scenes.length)
  return <section className="locations wrap" id="locations" aria-label="Thon Doe concept renders"
    onKeyDown={event=>{
      if (['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault()
        advance(event.key==='ArrowLeft'?-1:1)
      }
    }}>
    <div className="locations-head">
      <h2>Thon Doe in different light</h2>
      <div>
        <button type="button" aria-label="Previous render" onClick={()=>advance(-1)}><Arrow direction="left" size={24}/></button>
        <button type="button" aria-label="Next render" onClick={()=>advance(1)}><Arrow size={24}/></button>
      </div>
    </div>
    <figure>
      <a key={file} href={'/news/'+file+'.jpg'} aria-label={'Open '+title+' at full size'}>
        <img src={'/news/'+file+'.jpg'} alt={alt} loading="lazy"/>
      </a>
      <figcaption>
        <span aria-live="polite">{index+1} / {scenes.length} &nbsp; {title}</span>
        <span>Blender Cycles render. {description}</span>
      </figcaption>
    </figure>
    <div className="photo-links">
      {scenes.slice(1).map(([name, caption]) => <a key={name} href={'/news/'+name+'.jpg'}>{caption}</a>)}
    </div>
  </section>
}
