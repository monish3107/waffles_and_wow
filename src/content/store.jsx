import { createContext, useContext } from 'react'
import defaults from './defaults.json'

export { defaults }

// Built-in photos are referenced as "asset:<file name>"; uploads are plain URLs.
const files = import.meta.glob('../assets/*.webp', { eager: true, query: '?url', import: 'default' })
export const assets = Object.fromEntries(Object.entries(files).map(([p, url]) => [`asset:${p.split('/').pop().replace('.webp', '')}`, url]))
export const src = (value) => assets[value] ?? value ?? ''
export const webUrl = (value) => (/^https?:\/\//i.test(value || '') ? value : '')

// Saved content sits on top of the defaults, so fields added later still have a value.
export function merge(saved) {
  if (!saved) return structuredClone(defaults)
  const out = structuredClone(defaults)
  for (const [key, value] of Object.entries(saved)) {
    const plain = value && typeof value === 'object' && !Array.isArray(value)
    out[key] = plain ? { ...out[key], ...value } : value
  }
  // Sections added in an update are slotted into an order saved before they existed.
  defaults.sections.forEach((section, i) => {
    if (out.sections.some((s) => s.id === section.id)) return
    const previous = out.sections.findIndex((s) => s.id === defaults.sections[i - 1]?.id)
    out.sections.splice(previous + 1, 0, { ...section })
  })
  return out
}

const fallbacks = { display: 'system-ui, sans-serif', script: 'cursive', body: 'system-ui, sans-serif' }
export function applyTheme({ colors, fonts }) {
  const root = document.documentElement.style
  for (const [name, hex] of Object.entries(colors)) root.setProperty(`--color-${name}`, hex)
  for (const [role, font] of Object.entries(fonts))
    root.setProperty(role === 'body' ? '--font-sans' : `--font-${role}`, `"${font}", ${fallbacks[role]}`)
}

export const ContentContext = createContext(defaults)
export const useContent = () => useContext(ContentContext)

// Sections that are switched on and have something to show.
export const hasReview = (r) => Boolean(r.text?.trim() || r.photos?.some(Boolean))

export function liveSections(c) {
  return c.sections.filter((s) => {
    if (!s.visible) return false
    if (s.id === 'reviews') return c.reviews.google || c.reviews.items.some(hasReview)
    if (s.id === 'favourites') return c.menu.products.some((p) => p.featured)
    if (s.id === 'brownie') return c.menu.products.some((p) => p.category === c.brownie.category)
    if (s.id === 'gallery') return c.gallery.photos.length > 0
    if (s.id === 'spin') return c.menu.products.length > 1
    return true
  })
}
export const anchor = { hero: 'home', favourites: 'favourites', menu: 'menu', brownie: 'brownie-bowls', about: 'about', gallery: 'gallery', spin: 'spin', game: 'play', reviews: 'reviews', location: 'find-us' }
