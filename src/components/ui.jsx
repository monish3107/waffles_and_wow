import { useContent, src, liveSections, anchor } from '../content/store.jsx'

export function useLogo() {
  return src(useContent().logo)
}

export function useNavLinks() {
  return liveSections(useContent()).filter((s) => s.navLabel).map((s) => [anchor[s.id], s.navLabel])
}

export function useHas() {
  const live = liveSections(useContent())
  return (id) => live.some((s) => s.id === id)
}

export function directions(business) {
  return /^https?:/i.test(business.directionsUrl) ? business.directionsUrl
    : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${business.name}, ${business.address.replace(/\n/g, ' ')}`)
}

export const telHref = (phone) => `tel:${phone.replace(/^0/, '+91').replace(/[^+\d]/g, '')}`

export function go(e, id) {
  e.preventDefault()
  // window.scrollTo, not scrollIntoView: the latter also scrolls the admin page around the preview.
  const el = document.getElementById(id)
  const offset = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0
  window.scrollTo({ top: el && id !== 'home' ? el.getBoundingClientRect().top + window.scrollY - offset : 0 })
}

// Melted-chocolate edge: the one signature shape, lifted from the printed menu.
export function Drip({ className = 'text-choc', flip = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 720 60" preserveAspectRatio="none"
      className={`pointer-events-none block h-8 w-full sm:h-12 ${flip ? 'rotate-180' : ''} ${className}`}>
      <path fill="currentColor" d="M0 0H720V14C700 14 698 40 682 40S666 16 646 16 622 24 604 24 590 54 570 54 552 18 528 18 500 34 478 34 458 12 434 12 414 46 396 46 380 20 354 20 330 30 308 30 292 58 274 58 258 14 232 14 204 36 182 36 166 18 142 18 122 48 104 48 88 16 64 16 42 28 26 28 12 18 0 18Z" />
    </svg>
  )
}
