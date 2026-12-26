import { useState } from 'react'
import { api } from './api.js'
import { Text, Price, Select, Check, Image, Card, Add, RowTools } from './fields.jsx'
import { defaults, hasReview } from '../content/store.jsx'
import { fontOptions } from '../fonts.js'

const linkWarning = (value) => (value && !/^https?:\/\//i.test(value) ? 'This link will not show. It must start with https://' : '')
const embedAddress = (value) => (/src="([^"]+)"/.exec(value)?.[1] ?? value).trim()
const uid = () => crypto.randomUUID?.() ?? String(Date.now() + Math.random())
const patch = (list, i, value) => list.map((x, n) => (n === i ? { ...x, ...value } : x))

const sectionNames = { hero: 'Top banner', favourites: 'Customer favourites', menu: 'Menu', brownie: 'Brownie Bowl feature', about: 'About us', gallery: 'Gallery', reviews: 'Google reviews', location: 'Find us', spin: 'Spin the wheel', game: 'Topping game' }

export function Sections({ c, set }) {
  const change = (sections) => set({ ...c, sections })
  return (
    <>
      <p className="text-sm">Use the arrows to reorder. Untick “Show” to remove a section from the site; you can bring it back any time.</p>
      {c.sections.map((s, i) => (
        <Card key={s.id} title={sectionNames[s.id]}>
          <div className="flex items-center justify-between">
            <Check label="Show" checked={s.visible} onChange={(visible) => change(patch(c.sections, i, { visible }))} />
            <RowTools list={c.sections} index={i} onChange={change} name={sectionNames[s.id]} confirmText={false} />
          </div>
          <Text label="Name in the top navigation" value={s.navLabel} onChange={(navLabel) => change(patch(c.sections, i, { navLabel }))} hint="Leave empty to keep it out of the navigation." />
          {s.id === 'reviews' && !c.reviews.google && !c.reviews.items.some(hasReview) && <p className="text-xs text-amber-700">Hidden until you add a review or turn on Google reviews.</p>}
        </Card>
      ))}
    </>
  )
}

export function Content({ c, set }) {
  const field = (section, key, label, extra) => (
    <Text label={label} value={c[section][key]} onChange={(v) => set({ ...c, [section]: { ...c[section], [key]: v } })} {...extra} />
  )
  const image = (section, key, label, extra) => (
    <Image label={label} value={c[section][key]} onChange={(v) => set((now) => ({ ...now, [section]: { ...now[section], [key]: v } }))} {...extra} />
  )
  const toggle = (key, label) => <Check label={label} checked={c.hero[key]} onChange={(v) => set({ ...c, hero: { ...c.hero, [key]: v } })} />
  return (
    <>
      <Card title="Logo">
        <Image label="Logo" value={c.logo} onChange={(logo) => set((now) => ({ ...now, logo }))} />
      </Card>
      <Card title="Top banner">
        {field('hero', 'heading', 'Heading')}
        {field('hero', 'highlight', 'Highlighted words')}
        {field('hero', 'subheading', 'Line below the heading')}
        {field('hero', 'primaryLabel', 'Menu button')}
        {field('hero', 'secondaryLabel', 'Shop button')}
        {image('hero', 'image', 'Main photo (a cut-out with a transparent background looks best)')}
        {field('hero', 'imageAlt', 'Describe the photo')}
        {toggle('animate', 'Float the photo gently')}
        {toggle('showLogo', 'Show the logo above the heading')}
      </Card>
      <Card title="Fun extras">
        {[['mascot', 'Talking waffle in the corner'], ['sprinkles', 'Sprinkle burst when the big photo is tapped']].map(([key, label]) => (
          <Check key={key} label={label} checked={c.fun[key]} onChange={(v) => set({ ...c, fun: { ...c.fun, [key]: v } })} />
        ))}
        {field('fun', 'lines', 'What the waffle says (one per line)', { multiline: true })}
        {field('spin', 'heading', 'Wheel heading')}
        {field('spin', 'subheading', 'Wheel line below')}
        {field('spin', 'buttonLabel', 'Wheel button')}
        {field('spin', 'verdicts', 'Wheel result lines (one per line)', { multiline: true })}
        {field('game', 'heading', 'Game heading')}
        {field('game', 'subheading', 'Game line below')}
        {field('game', 'buttonLabel', 'Game button')}
        <p className="text-xs text-neutral-500">Show, hide or move the wheel and game in the Sections tab.</p>
      </Card>
      <Card title="Customer favourites">
        {field('favourites', 'heading', 'Heading')}
        {field('favourites', 'subheading', 'Line below')}
        {field('favourites', 'buttonLabel', 'Button')}
        <p className="text-xs text-neutral-500">Choose the items shown here in the Menu tab.</p>
      </Card>
      <Card title="Menu heading">
        {field('menuSection', 'heading', 'Heading')}
        {field('menuSection', 'subheading', 'Line below')}
      </Card>
      <Card title="Brownie Bowl feature">
        {field('brownie', 'heading', 'Heading')}
        {field('brownie', 'subheading', 'Line below')}
        <Select label="Menu category to feature" value={c.brownie.category} options={c.menu.categories.map((x) => [x.id, x.name])}
          onChange={(category) => set({ ...c, brownie: { ...c.brownie, category } })} />
        {field('brownie', 'note', 'Add-on note', { hint: 'Update this if the add-on price changes.' })}
        {image('brownie', 'poster', 'Poster', { optional: true })}
        {field('brownie', 'posterLabel', 'Poster button')}
      </Card>
      <Card title="About us">
        {field('about', 'kicker', 'Handwritten line')}
        {field('about', 'heading', 'Heading')}
        {field('about', 'body', 'Story', { multiline: true })}
        {image('about', 'image', 'Photo')}
        {field('about', 'imageAlt', 'Describe the photo')}
      </Card>
      <Card title="Find us and footer">
        {field('location', 'heading', 'Find us heading')}
        {image('location', 'image', 'Shop photo (shown when there is no map)', { optional: true })}
        {field('footer', 'tagline', 'Footer tagline')}
      </Card>
    </>
  )
}

export function Menu({ c, set }) {
  const { categories, products, addOns } = c.menu
  const save = (key, list) => set({ ...c, menu: { ...c.menu, [key]: list } })
  const edit = (id, value) => set((now) => ({ ...now, menu: { ...now.menu, products: now.menu.products.map((p) => (p.id === id ? { ...p, ...value } : p)) } }))
  return (
    <>
      {categories.map((cat, ci) => {
        const items = products.filter((p) => p.category === cat.id)
        const reorder = (next) => save('products', categories.flatMap((x) => (x.id === cat.id ? next : products.filter((p) => p.category === x.id))))
        return (
          <details key={cat.id} className="rounded-xl border border-neutral-200 bg-white p-4">
            <summary className="cursor-pointer font-bold">{cat.name || 'Unnamed category'} ({items.length})</summary>
            <div className="mt-3 space-y-3">
              <Text label="Category name" value={cat.name} onChange={(name) => save('categories', patch(categories, ci, { name }))} />
              <RowTools list={categories} index={ci} name={`category ${cat.name}`} confirmText={`Delete “${cat.name}” and its ${items.length} items?`}
                onChange={(next) => set({ ...c, menu: { ...c.menu, categories: next, products: products.filter((p) => next.some((x) => x.id === p.category)) } })} />
              {items.map((p, i) => (
                <Card key={p.id}>
                  <div className="grid grid-cols-[1fr_6rem] gap-2">
                    <Text label="Item" value={p.name} onChange={(name) => edit(p.id, { name })} />
                    <Price value={p.price} onChange={(price) => edit(p.id, { price })} />
                  </div>
                  <Text label="Description (optional)" value={p.description} onChange={(description) => edit(p.id, { description })} />
                  <Image label="Photo" optional value={p.image} onChange={(img) => edit(p.id, { image: img })} />
                  <Check label="Show in Customer favourites" checked={p.featured} onChange={(featured) => edit(p.id, { featured })} />
                  <RowTools list={items} index={i} onChange={reorder} name={p.name || 'item'} />
                </Card>
              ))}
              <Add onClick={() => save('products', [...products, { id: uid(), category: cat.id, name: 'New item', price: 0, image: '', description: '', featured: false }])}>Add item</Add>
            </div>
          </details>
        )
      })}
      <Add onClick={() => save('categories', [...categories, { id: uid(), name: 'New category' }])}>Add category</Add>
      <Card title="Add-ons">
        {addOns.map((a, i) => (
          <div key={a.id} className="space-y-2 border-b border-neutral-200 pb-3">
            <div className="grid grid-cols-[1fr_6rem] gap-2">
              <Text label="Add-on" value={a.name} onChange={(name) => save('addOns', patch(addOns, i, { name }))} />
              <Price value={a.price} onChange={(price) => save('addOns', patch(addOns, i, { price }))} />
            </div>
            <RowTools list={addOns} index={i} onChange={(l) => save('addOns', l)} name={a.name || 'add-on'} />
          </div>
        ))}
        <Add onClick={() => save('addOns', [...addOns, { id: uid(), name: 'New add-on', price: 0 }])}>Add add-on</Add>
      </Card>
    </>
  )
}

export function Gallery({ c, set }) {
  const { photos } = c.gallery
  const save = (next) => set({ ...c, gallery: { ...c.gallery, photos: next } })
  const edit = (id, value) => set((now) => ({ ...now, gallery: { ...now.gallery, photos: now.gallery.photos.map((p) => (p.id === id ? { ...p, ...value } : p)) } }))
  return (
    <>
      <Text label="Gallery heading" value={c.gallery.heading} onChange={(heading) => set({ ...c, gallery: { ...c.gallery, heading } })} />
      {photos.map((p, i) => (
        <Card key={p.id}>
          <Image label={`Photo ${i + 1}`} value={p.image} onChange={(image) => edit(p.id, { image })} />
          <Text label="Describe the photo" value={p.alt} onChange={(alt) => edit(p.id, { alt })} />
          <Check label="Tall tile" checked={p.tall} onChange={(tall) => edit(p.id, { tall })} />
          <RowTools list={photos} index={i} onChange={save} name={`photo ${i + 1}`} />
        </Card>
      ))}
      <Add onClick={() => save([...photos, { id: uid(), image: '', alt: '', tall: false }])}>Add photo</Add>
    </>
  )
}

function GoogleTest() {
  const [result, setResult] = useState('')
  const run = async () => {
    setResult('Asking Google…')
    try {
      const d = await api('google-reviews')
      setResult(`Working: Google sent ${d.reviews.length} review(s). Rating ${d.rating ?? 'not given'} from ${d.count ?? 0}.`)
    } catch (e) { setResult(e.message) }
  }
  return (
    <>
      <button type="button" onClick={run} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold">Test Google connection</button>
      <p role="status" className="text-sm">{result}</p>
    </>
  )
}

const MAX_PHOTOS = 4

export function Reviews({ c, set }) {
  const r = c.reviews
  const save = (value) => set({ ...c, reviews: { ...r, ...value } })
  const field = (key, label, hint) => <Text label={label} value={r[key]} onChange={(v) => save({ [key]: v })} hint={hint} />
  // Uploads finish later, so change the review as it is then, not as it was when the upload began.
  const edit = (id, change) => set((now) => ({ ...now, reviews: { ...now.reviews, items: now.reviews.items.map((x) => (x.id === id ? { ...x, ...change(x) } : x)) } }))
  return (
    <>
      <Card>
        {field('heading', 'Heading')}
        {field('subheading', 'Line below')}
        {field('link', 'Link to your Google reviews', linkWarning(r.link) || 'Starts with https://')}
        {field('linkLabel', 'Link button')}
      </Card>
      <Card title="Automatic from Google">
        <Check label="Show live reviews from Google" checked={r.google} onChange={(google) => save({ google })} />
        <p className="text-xs text-neutral-500">Needs a Google API key and Place ID in Vercel (see README). Google sends at most five reviews, without the photos customers attached.</p>
        <GoogleTest />
      </Card>
      <p className="text-sm">Reviews you add yourself. Copy them word for word; you can include the reviewer’s picture and the photos from the review.</p>
      {r.items.map((item, i) => {
        const photos = item.photos || []
        return (
          <Card key={item.id} title={`Review ${i + 1}`}>
            <Text label="Reviewer name" value={item.name} onChange={(name) => save({ items: patch(r.items, i, { name }) })} />
            <Image label="Profile picture" optional value={item.avatar} onChange={(avatar) => edit(item.id, () => ({ avatar }))} />
            <Select label="Stars" value={item.rating} options={[5, 4, 3, 2, 1].map((n) => [n, `${n} stars`])} onChange={(v) => save({ items: patch(r.items, i, { rating: Number(v) }) })} />
            <Text label="Review" multiline value={item.text} onChange={(text) => save({ items: patch(r.items, i, { text }) })} />
            <Text label="Date (optional)" value={item.date} onChange={(date) => save({ items: patch(r.items, i, { date }) })} placeholder="March 2026" />
            {photos.map((photo, n) => (
              <Image key={`${photo}-${n}`} label={`Review photo ${n + 1}`} optional value={photo}
                onChange={(value) => edit(item.id, (x) => ({ photos: value ? x.photos.map((p, k) => (k === n ? value : p)) : x.photos.filter((_, k) => k !== n) }))} />
            ))}
            {photos.length < MAX_PHOTOS && (
              <Image label="Add a photo to this review" value="" onChange={(value) => edit(item.id, (x) => ({ photos: [...(x.photos || []), value] }))} />
            )}
            <RowTools list={r.items} index={i} onChange={(items) => save({ items })} name={`review ${i + 1}`} />
          </Card>
        )
      })}
      <Add onClick={() => save({ items: [...r.items, { id: uid(), name: '', rating: 5, text: '', date: '', avatar: '', photos: [] }] })}>Add review</Add>
    </>
  )
}

const colorNames = { choc: 'Text and main brown', dark: 'Dark sections and footer', cream: 'Page background', yolk: 'Buttons and price highlights', caramel: 'Secondary accent', milk: 'Cards' }

export function Design({ c, set }) {
  const { colors, fonts } = c.theme
  const save = (value) => set({ ...c, theme: { ...c.theme, ...value } })
  return (
    <>
      <Card title="Colours">
        {Object.entries(colorNames).map(([key, label]) => (
          <label key={key} className="flex items-center justify-between gap-3 text-sm font-semibold">
            {label}
            <input type="color" className="h-9 w-14" value={colors[key]} onChange={(e) => save({ colors: { ...colors, [key]: e.target.value } })} />
          </label>
        ))}
      </Card>
      <Card title="Fonts">
        {[['display', 'Headings'], ['script', 'Handwritten accents'], ['body', 'Body text and menu']].map(([role, label]) => (
          <Select key={role} label={label} value={fonts[role]} options={fontOptions[role].map((f) => [f, f])} onChange={(v) => save({ fonts: { ...fonts, [role]: v } })} />
        ))}
      </Card>
      <Add onClick={() => set({ ...c, theme: structuredClone(defaults.theme) })}>Restore original colours and fonts</Add>
    </>
  )
}

export function Shop({ c, set }) {
  const field = (key, label, extra) => <Text label={label} value={c.business[key]} onChange={(v) => set({ ...c, business: { ...c.business, [key]: v } })} {...extra} />
  return (
    <Card title="Shop details">
      {field('name', 'Shop name')}
      {field('address', 'Address', { multiline: true })}
      {field('phone', 'Phone number')}
      {field('hours', 'Opening hours', { placeholder: 'Every day, 12 noon to 11 pm' })}
      {field('instagram', 'Instagram link', { hint: linkWarning(c.business.instagram) || 'Starts with https://' })}
      {field('directionsUrl', 'Google Maps listing link', { hint: linkWarning(c.business.directionsUrl) || 'Used by “Get Directions”. Empty searches for your address.' })}
      <Text label="Map embed address" value={c.business.mapEmbedUrl} onChange={(v) => set({ ...c, business: { ...c.business, mapEmbedUrl: embedAddress(v) } })}
        hint={linkWarning(c.business.mapEmbedUrl) || 'In Google Maps: Share, Embed a map, Copy HTML, then paste it here.'} />
    </Card>
  )
}
