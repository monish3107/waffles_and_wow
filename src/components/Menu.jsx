import { useState } from 'react'
import { useContent } from '../content/store.jsx'
import MenuCategoryTabs from './MenuCategoryTabs.jsx'
import MenuProductCard from './MenuProductCard.jsx'

export default function Menu() {
  const [active, setActive] = useState('all')
  const { menu, menuSection, brownie } = useContent()
  const { categories, products, addOns } = menu
  const filled = categories.filter((c) => products.some((p) => p.category === c.id))
  const current = filled.some((c) => c.id === active) ? active : 'all'
  const shown = filled.filter((c) => current === 'all' || c.id === current)
  return (
    <section id="menu" className="py-16">
      <div className="wrap text-center">
        <h2 className="h2">{menuSection.heading}</h2>
        <p className="mt-3">{menuSection.subheading}</p>
      </div>
      <MenuCategoryTabs categories={filled} active={current} onChange={setActive} />
      <div className="wrap" aria-live="polite">
        {shown.map((c) => (
          <div key={c.id} className="mt-10">
            <h3 className="mb-5 inline-block -rotate-1 rounded-full bg-choc px-6 py-1.5 text-xl font-bold text-milk sm:text-2xl">{c.name}</h3>
            <div className="grid grid-cols-2 gap-3 max-[339px]:grid-cols-1 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {products.filter((p) => p.category === c.id).map((p) => <MenuProductCard key={p.id} product={p} />)}
            </div>
            {c.id === brownie.category && addOns.map((a) => (
              <p key={a.id} className="mt-5 font-semibold">Add-on: {a.name} <span className="tag ml-2">₹{a.price}</span></p>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
