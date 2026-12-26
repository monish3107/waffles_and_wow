import { useState } from 'react'
import { motion } from 'framer-motion'
import { useContent, src } from '../content/store.jsx'
import { useLogo, Drip } from './ui.jsx'
import Lightbox from './Lightbox.jsx'

export default function BrownieBowlFeature() {
  const [open, setOpen] = useState(false)
  const { brownie, menu } = useContent()
  const logo = useLogo()
  return (
    <section id="brownie-bowls" className="bg-dark text-milk">
      <Drip className="text-cream" />
      <div className="wrap py-14 text-center">
        <h2 className="h2 text-yolk">{brownie.heading}</h2>
        <p className="mt-3">{brownie.subheading}</p>
        <div className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {menu.products.filter((p) => p.category === brownie.category).map((p, i) => (
            <motion.figure key={p.id} initial={{ opacity: 0, scale: 0.92 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.12 }}>
              <div className="mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-full border-4 border-yolk bg-milk">
                {p.image
                  ? <img src={src(p.image)} alt={p.name} loading="lazy" className="size-full object-cover" />
                  : <div className="grid size-full place-content-center justify-items-center gap-2 text-choc"><img src={logo} alt="" className="w-40" /><span className="text-sm">Photo coming soon</span></div>}
              </div>
              <figcaption className="mt-4">
                <h3 className="text-2xl font-bold">{p.name}</h3>
                <p className="mt-2"><span className="tag text-xl">₹{p.price}</span></p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
        {brownie.note && <p className="mt-10 font-script text-xl text-yolk">{brownie.note}</p>}
        {brownie.poster && <div><button onClick={() => setOpen(true)} className="btn btn-line mt-6">{brownie.posterLabel}</button></div>}
      </div>
      <Drip className="text-cream" flip />
      {open && <Lightbox items={[{ src: src(brownie.poster), alt: brownie.posterLabel }]} index={0} onClose={() => setOpen(false)} />}
    </section>
  )
}
