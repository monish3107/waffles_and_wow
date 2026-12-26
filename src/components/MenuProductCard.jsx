import { useContent, src } from '../content/store.jsx'
import { useLogo } from './ui.jsx'

export default function MenuProductCard({ product }) {
  const { menu } = useContent()
  const logo = useLogo()
  const category = menu.categories.find((c) => c.id === product.category)?.name
  return (
    <article className="wiggle group flex flex-col overflow-hidden rounded-2xl bg-milk ring-1 ring-choc/10 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-choc/15">
      <div className="aspect-square overflow-hidden">
        {product.image ? (
          <img src={src(product.image)} alt={`${product.name}, ${category}`} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid size-full place-content-center justify-items-center gap-2 bg-caramel/10 p-3">
            <img src={logo} alt="" loading="lazy" className="w-2/5 opacity-60" />
            <span className="text-xs text-choc/70">Photo coming soon</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col items-start gap-1 p-3 sm:p-4">
        <p className="text-xs leading-snug text-choc/75">{category}</p>
        <h3 className="font-sans! text-sm font-semibold break-words sm:text-base">{product.name}</h3>
        {product.description && <p className="text-sm">{product.description}</p>}
        <p className="mt-auto pt-2"><span className="tag">₹{product.price}</span></p>
      </div>
    </article>
  )
}
