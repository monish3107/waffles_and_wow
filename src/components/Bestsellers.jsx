import { useContent } from '../content/store.jsx'
import MenuProductCard from './MenuProductCard.jsx'
import { useHas, go } from './ui.jsx'

export default function Bestsellers() {
  const { favourites, menu } = useContent()
  const has = useHas()
  return (
    <section id="favourites" className="bg-caramel/15 py-16">
      <div className="wrap text-center">
        <h2 className="h2">{favourites.heading}</h2>
        <p className="mt-3">{favourites.subheading}</p>
        <div className="mt-10 grid grid-cols-2 gap-3 text-left max-[339px]:grid-cols-1 sm:gap-5 lg:grid-cols-4">
          {menu.products.filter((p) => p.featured).map((p) => <MenuProductCard key={p.id} product={p} />)}
        </div>
        {has('menu') && <a href="#menu" onClick={(e) => go(e, 'menu')} className="btn btn-yolk mt-10">{favourites.buttonLabel}</a>}
      </div>
    </section>
  )
}
