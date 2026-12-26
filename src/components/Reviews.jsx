import { useEffect, useRef, useState } from 'react'
import { Star } from 'lucide-react'
import Lightbox from './Lightbox.jsx'
import { useContent, src, webUrl, hasReview } from '../content/store.jsx'

const PAGE = 6
const LONG = 220
// Columns appear as space allows; one or two reviews stay centred instead of stretching.
const grid = 'mt-8 grid justify-center gap-5 text-left [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),21rem))]'

function Stars({ rating }) {
  return (
    <div role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-1 text-caramel">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} aria-hidden="true" fill={n <= rating ? 'currentColor' : 'none'} />)}
    </div>
  )
}

function Avatar({ image, name }) {
  const [broken, setBroken] = useState('')
  return image && broken !== image
    ? <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(image)} className="size-11 shrink-0 rounded-full object-cover" />
    : <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-yolk font-bold text-dark">{Array.from(name.trim())[0]?.toUpperCase() || '?'}</span>
}

function ReviewCard({ name, profile, avatar, rating, text, date, photos = [], url, onPhoto }) {
  const [open, setOpen] = useState(false)
  const long = text.length > LONG || text.split('\n').length > 5
  return (
    <figure className="flex min-w-0 flex-col rounded-2xl bg-milk p-5 ring-1 ring-choc/10">
      <figcaption className="flex items-center gap-3">
        <Avatar image={avatar} name={name} />
        <span className="min-w-0 break-words">
          {profile ? <a href={profile} target="_blank" rel="noreferrer" className="font-bold underline-offset-2 hover:underline">{name}</a> : <strong>{name}</strong>}
          {date && <span className="block text-sm text-choc/70">{date}</span>}
        </span>
      </figcaption>
      <div className="mt-3"><Stars rating={rating} /></div>
      {text && <blockquote className={`mt-3 leading-relaxed whitespace-pre-line break-words ${long && !open ? 'line-clamp-5' : ''}`}>{text}</blockquote>}
      {long && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 self-start text-sm font-bold underline">{open ? 'Show less' : 'Read more'}</button>}
      {photos.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {photos.map((photo, i) => (
            <li key={i}>
              <button type="button" onClick={() => onPhoto(i)} aria-label={`Open photo ${i + 1} from ${name}`} className="block overflow-hidden rounded-xl">
                <img src={photo} alt="" loading="lazy" className="size-20 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {url && <a href={url} target="_blank" rel="noreferrer" className="mt-3 self-start text-sm underline">View on Google Maps</a>}
    </figure>
  )
}

// Asks Google only when a visitor scrolls near the reviews, to keep the number of paid calls down.
function useGoogle(on, ref) {
  const [state, setState] = useState(null)
  useEffect(() => {
    if (!on) return
    let live = true
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      fetch('/api/google-reviews', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => live && setState(data))
        .catch(() => live && setState({ failed: true }))
    }, { rootMargin: '600px' })
    seen.observe(ref.current)
    return () => { live = false; seen.disconnect() }
  }, [on, ref])
  return on ? state : null
}

export default function Reviews() {
  const { reviews, business } = useContent()
  const ref = useRef(null)
  const google = useGoogle(reviews.google, ref)
  const [shown, setShown] = useState(PAGE)
  const [viewer, setViewer] = useState(null)

  const mine = reviews.items.filter(hasReview)
  const live = google?.reviews || []
  const link = webUrl(reviews.link) || google?.url ||
    (reviews.google ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${business.name}, ${business.address}`) : '')

  return (
    <section ref={ref} id="reviews" className="py-16">
      <div className="wrap text-center">
        <h2 className="h2">{reviews.heading}</h2>
        <p className="mt-3">{reviews.subheading}</p>

        {live.length > 0 && (
          <>
            <p className="mt-6 font-bold">
              {google.rating && <>{google.rating} out of 5 from {google.count} ratings on <span translate="no">Google Maps</span></>}
            </p>
            <div className={grid}>{live.map((r, i) => <ReviewCard key={i} {...r} />)}</div>
            <p className="mt-3 text-sm text-choc/70">From <span translate="no">Google Maps</span>. Up to five reviews, chosen and ordered by Google by relevance.</p>
          </>
        )}

        {mine.length > 0 && (
          <>
            <div className={grid}>
              {mine.slice(0, shown).map((r) => {
                const photos = (r.photos || []).filter(Boolean).map(src)
                return (
                  <ReviewCard key={r.id} {...r} text={r.text?.trim() || ''} avatar={src(r.avatar)} photos={photos}
                    onPhoto={(index) => setViewer({ index, items: photos.map((p, i) => ({ src: p, alt: `Photo ${i + 1} from ${r.name}` })) })} />
                )
              })}
            </div>
            {mine.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} className="mt-6 font-bold underline">Show more reviews ({mine.length - shown} left)</button>}
          </>
        )}

        {link && <div><a href={link} target="_blank" rel="noreferrer" className="btn btn-yolk mt-10">{reviews.linkLabel}</a></div>}
      </div>
      {viewer && <Lightbox {...viewer} onClose={() => setViewer(null)} />}
    </section>
  )
}
