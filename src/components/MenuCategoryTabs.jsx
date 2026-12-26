export default function MenuCategoryTabs({ categories, active, onChange }) {
  const select = (id, el) => {
    onChange(id)
    const row = el.parentElement
    row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2 })
  }
  return (
    <div className="sticky top-16 z-30 mt-8 border-y border-choc/10 bg-cream">
      <div role="group" aria-label="Filter menu by category" className="scrollbar-none relative mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3 sm:px-8 lg:flex-wrap lg:justify-center">
        {[{ id: 'all', name: 'All Items' }, ...categories].map((c) => (
          <button key={c.id} aria-pressed={active === c.id} onClick={(e) => select(c.id, e.currentTarget)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${active === c.id ? 'bg-choc text-milk' : 'bg-milk ring-1 ring-choc/20 hover:bg-yolk'}`}>
            {c.name}
          </button>
        ))}
      </div>
    </div>
  )
}
