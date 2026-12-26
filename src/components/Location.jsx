import { MapPin, Phone, Clock } from 'lucide-react'
import { useContent, src, webUrl } from '../content/store.jsx'
import { directions, telHref } from './ui.jsx'

export default function Location() {
  const { business, location: section } = useContent()
  return (
    <section id="find-us" className="py-16">
      <div className="wrap grid items-center gap-10 md:grid-cols-2">
        <div>
          <h2 className="h2">{section.heading}</h2>
          <address className="mt-6 flex gap-3 not-italic">
            <MapPin className="mt-1 shrink-0 text-caramel" aria-hidden="true" />
            <span><strong>{business.name}</strong><span className="block whitespace-pre-line">{business.address}</span></span>
          </address>
          <p className="mt-4 flex gap-3"><Phone className="shrink-0 text-caramel" aria-hidden="true" /><a href={telHref(business.phone)} className="underline">{business.phone}</a></p>
          {business.hours && <p className="mt-4 flex gap-3"><Clock className="shrink-0 text-caramel" aria-hidden="true" />{business.hours}</p>}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href={directions(business)} target="_blank" rel="noreferrer" className="btn btn-choc">Get Directions</a>
            <a href={telHref(business.phone)} className="btn btn-line">Call the Shop</a>
          </div>
        </div>
        {webUrl(business.mapEmbedUrl)
          ? <iframe title="Map to Waffles & Wow" src={business.mapEmbedUrl} loading="lazy" className="h-96 w-full rounded-3xl border-0" />
          : section.image && <img src={src(section.image)} loading="lazy" alt={section.imageAlt} className="w-full rounded-3xl" />}
      </div>
    </section>
  )
}
