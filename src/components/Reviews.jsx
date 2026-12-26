import { Star } from 'lucide-react'
import { useContent, webUrl } from '../content/store.jsx'

export default function Reviews() {
  const { reviews } = useContent()
  return (
    <section id="reviews" className="py-16">
      <div className="wrap text-center">
        <h2 className="h2">{reviews.heading}</h2>
        <p className="mt-3">{reviews.subheading}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-5 text-left">
          {reviews.items.filter((r) => r.text.trim()).map((r) => (
            <figure key={r.id} className="flex w-full max-w-sm flex-col rounded-2xl bg-milk p-6 ring-1 ring-choc/10">
              <div role="img" aria-label={`${r.rating} out of 5 stars`} className="flex gap-1 text-caramel">
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} aria-hidden="true" fill={n <= r.rating ? 'currentColor' : 'none'} />)}
              </div>
              <blockquote className="mt-3 flex-1 leading-relaxed whitespace-pre-line break-words">{r.text}</blockquote>
              <figcaption className="mt-4 text-sm"><strong>{r.name}</strong>{r.date && <span className="block text-choc/70">{r.date}</span>}</figcaption>
            </figure>
          ))}
        </div>
        {webUrl(reviews.link) && <a href={reviews.link} target="_blank" rel="noreferrer" className="btn btn-yolk mt-10">{reviews.linkLabel}</a>}
      </div>
    </section>
  )
}
