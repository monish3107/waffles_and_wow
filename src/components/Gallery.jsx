import { useState } from 'react'
import Lightbox from './Lightbox.jsx'
import { useContent, src } from '../content/store.jsx'

export default function Gallery() {
  const [at, setAt] = useState(null)
  const { gallery } = useContent()
  const photos = gallery.photos.filter((p) => p.image).map((p) => ({ ...p, src: src(p.image) }))
  return (
    <section id="gallery" className="bg-caramel/15 py-16">
      <div className="wrap">
        <h2 className="h2 text-center">{gallery.heading}</h2>
        <div className="mt-10 grid grid-flow-dense auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[15rem] md:grid-cols-4 md:auto-rows-[16rem]">
          {photos.map((p, i) => (
            <button key={p.id} onClick={() => setAt(i)} aria-label={`Enlarge: ${p.alt}`}
              className={`group overflow-hidden rounded-2xl ${p.tall ? 'row-span-2' : ''}`}>
              <img src={p.src} alt={p.alt} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
            </button>
          ))}
        </div>
      </div>
      {at !== null && <Lightbox items={photos} index={at} onClose={() => setAt(null)} />}
    </section>
  )
}
